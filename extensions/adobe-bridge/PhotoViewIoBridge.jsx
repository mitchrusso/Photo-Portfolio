#target bridge

/* PhotoView.io Publish Extension for Adobe Bridge (ExtendScript). */
(function () {
  var VERSION = "1.0.3";
  var DEFAULT_URL = "https://photoview.io";
  var MAX_BYTES = 50 * 1024 * 1024;
  var settingsFile = new File(Folder.userData.fsName + "/PhotoViewIoBridge/settings.txt");

  function trim(value) { return String(value || "").replace(/^\s+|\s+$/g, ""); }
  function quote(value) {
    var text = String(value || "");
    if ($.os.toLowerCase().indexOf("windows") >= 0) return '"' + text.replace(/"/g, '\\"') + '"';
    return "'" + text.replace(/'/g, "'\\''") + "'";
  }
  function jsonString(value) {
    return '"' + String(value || "").replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r/g, "\\r").replace(/\n/g, "\\n") + '"';
  }
  function slugify(value) {
    return trim(value).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "bridge-portfolio";
  }
  function readableFileName(file) {
    try { return decodeURI(file.name); }
    catch (error) { return file.displayName || file.name; }
  }
  function parseJson(value) {
    var text = String(value || "");
    var index = 0;

    function invalid() { throw new Error("PhotoView.io returned an unreadable response."); }
    function skipWhitespace() {
      while (index < text.length && /\s/.test(text.charAt(index))) index += 1;
    }
    function parseString() {
      var result = "";
      if (text.charAt(index) !== '"') invalid();
      index += 1;
      while (index < text.length) {
        var character = text.charAt(index); index += 1;
        if (character === '"') return result;
        if (character === "\\") {
          if (index >= text.length) invalid();
          var escape = text.charAt(index); index += 1;
          if (escape === '"' || escape === "\\" || escape === "/") result += escape;
          else if (escape === "b") result += "\b";
          else if (escape === "f") result += "\f";
          else if (escape === "n") result += "\n";
          else if (escape === "r") result += "\r";
          else if (escape === "t") result += "\t";
          else if (escape === "u") {
            var hex = text.substring(index, index + 4);
            if (!/^[0-9a-fA-F]{4}$/.test(hex)) invalid();
            result += String.fromCharCode(parseInt(hex, 16)); index += 4;
          } else invalid();
        } else {
          if (character.charCodeAt(0) < 32) invalid();
          result += character;
        }
      }
      invalid();
    }
    function parseNumber() {
      var match = text.substring(index).match(/^-?(0|[1-9][0-9]*)(\.[0-9]+)?([eE][+-]?[0-9]+)?/);
      if (!match) invalid();
      index += match[0].length;
      var number = Number(match[0]);
      if (!isFinite(number)) invalid();
      return number;
    }
    function parseArray() {
      var result = []; index += 1; skipWhitespace();
      if (text.charAt(index) === "]") { index += 1; return result; }
      while (index < text.length) {
        result.push(parseValue()); skipWhitespace();
        if (text.charAt(index) === "]") { index += 1; return result; }
        if (text.charAt(index) !== ",") invalid();
        index += 1; skipWhitespace();
      }
      invalid();
    }
    function parseObject() {
      var result = {}; index += 1; skipWhitespace();
      if (text.charAt(index) === "}") { index += 1; return result; }
      while (index < text.length) {
        var key = parseString();
        if (key === "__proto__" || key === "prototype" || key === "constructor") invalid();
        skipWhitespace();
        if (text.charAt(index) !== ":") invalid();
        index += 1; skipWhitespace(); result[key] = parseValue(); skipWhitespace();
        if (text.charAt(index) === "}") { index += 1; return result; }
        if (text.charAt(index) !== ",") invalid();
        index += 1; skipWhitespace();
      }
      invalid();
    }
    function parseValue() {
      skipWhitespace();
      var character = text.charAt(index);
      if (character === '"') return parseString();
      if (character === "{") return parseObject();
      if (character === "[") return parseArray();
      if (character === "-" || /[0-9]/.test(character)) return parseNumber();
      if (text.substring(index, index + 4) === "true") { index += 4; return true; }
      if (text.substring(index, index + 5) === "false") { index += 5; return false; }
      if (text.substring(index, index + 4) === "null") { index += 4; return null; }
      invalid();
    }

    try {
      skipWhitespace();
      var result = parseValue();
      skipWhitespace();
      if (index !== text.length) invalid();
      return result;
    } catch (error) {
      throw new Error("PhotoView.io returned an unreadable response.");
    }
  }
  function readSettings() {
    var result = { apiUrl: DEFAULT_URL, apiKey: "", galleryName: "Bridge Portfolio", makePublic: false };
    if (!settingsFile.exists || !settingsFile.open("r")) return result;
    var lines = settingsFile.read().split("\n"); settingsFile.close();
    for (var i = 0; i < lines.length; i += 1) {
      var split = lines[i].indexOf("="); if (split < 1) continue;
      var key = lines[i].substring(0, split); var value = lines[i].substring(split + 1);
      if (key === "apiUrl") result.apiUrl = value;
      if (key === "apiKey") result.apiKey = value;
      if (key === "galleryName") result.galleryName = value;
      if (key === "makePublic") result.makePublic = value === "true";
    }
    return result;
  }
  function saveSettings(settings) {
    if (!settingsFile.parent.exists) settingsFile.parent.create();
    if (!settingsFile.open("w")) return;
    settingsFile.write("apiUrl=" + settings.apiUrl + "\napiKey=" + settings.apiKey + "\ngalleryName=" + settings.galleryName + "\nmakePublic=" + (settings.makePublic ? "true" : "false"));
    settingsFile.close();
  }
  function tempJson(body) {
    var file = new File(Folder.temp.fsName + "/photoview-bridge-" + new Date().getTime() + "-" + Math.floor(Math.random() * 100000) + ".json");
    if (!file.open("w")) throw new Error("Adobe Bridge could not create a temporary request file.");
    file.encoding = "UTF-8"; file.write(body); file.close(); return file;
  }
  function request(method, url, apiKey, bodyFile, uploadFile, contentType) {
    var responseFile = null;
    try {
      // Bridge returns the command's exit status, not its standard output.
      // Capture the body separately, including JSON from HTTP error responses.
      responseFile = tempJson("");
      var command = "curl --silent --show-error --max-time 240 -X " + method;
      command += " --output " + quote(responseFile.fsName);
      if (apiKey) command += " -H " + quote("x-photoviewpro-key: " + apiKey);
      command += " -H " + quote("Accept: application/json");
      if (contentType) command += " -H " + quote("Content-Type: " + contentType);
      if (bodyFile) command += " --data-binary @" + quote(bodyFile.fsName);
      if (uploadFile) command += " --upload-file " + quote(uploadFile.fsName);
      command += " " + quote(url);
      var exitCode = app.system(command);
      if (exitCode !== 0) throw new Error("PhotoView.io request could not be completed (curl exit code " + exitCode + ").");
      responseFile.encoding = "UTF-8";
      if (!responseFile.open("r")) throw new Error("Adobe Bridge could not read the PhotoView.io response.");
      var output = responseFile.read(); responseFile.close();
      return output;
    } finally {
      if (responseFile && responseFile.exists) responseFile.remove();
      if (bodyFile && bodyFile.exists) bodyFile.remove();
    }
  }
  function supportedFile(thumb) {
    if (!thumb || !(thumb.spec instanceof File)) return null;
    var file = thumb.spec; var extension = file.name.toLowerCase().split(".").pop();
    var types = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", heic: "image/heic", heif: "image/heif", tif: "image/tiff", tiff: "image/tiff" };
    return types[extension] ? { file: file, type: types[extension] } : null;
  }
  function selectedFiles() {
    var result = []; var selections = app.document ? app.document.selections : [];
    for (var i = 0; i < selections.length; i += 1) { var candidate = supportedFile(selections[i]); if (candidate) result.push(candidate); }
    return result;
  }
  function loadPortfolios(apiUrl, apiKey) {
    if (!apiKey) return [];
    try { return parseJson(request("GET", apiUrl + "/api/bridge/import", apiKey, null, null, null)).portfolios || []; }
    catch (error) { return []; }
  }
  function publish() {
    var files = selectedFiles();
    if (!files.length) { alert("Select one or more finished JPEG, PNG, WebP, HEIC, HEIF, or TIFF photographs in Adobe Bridge, then try again.", "PhotoView.io"); return; }
    var settings = readSettings(); var portfolios = loadPortfolios(settings.apiUrl, settings.apiKey);
    var dialog = new Window("dialog", "Publish to PhotoView.io"); dialog.orientation = "column"; dialog.alignChildren = ["fill", "top"];
    dialog.add("statictext", undefined, files.length + " supported photograph(s) selected. Each file may be up to 50 MB.");
    var urlGroup = dialog.add("group"); urlGroup.add("statictext", undefined, "API URL"); var apiUrl = urlGroup.add("edittext", undefined, settings.apiUrl); apiUrl.characters = 42;
    var keyGroup = dialog.add("group"); keyGroup.add("statictext", undefined, "Private key"); var apiKey = keyGroup.add("edittext", undefined, settings.apiKey, { noecho: true }); apiKey.characters = 42;
    var showKey = keyGroup.add("checkbox", undefined, "Show key");
    var keyPreview = dialog.add("edittext", undefined, "", { readonly: true }); keyPreview.characters = 58; keyPreview.visible = false;
    showKey.onClick = function () { keyPreview.text = showKey.value ? apiKey.text : ""; keyPreview.visible = showKey.value; dialog.layout.layout(true); };
    apiKey.onChanging = function () { if (showKey.value) keyPreview.text = apiKey.text; };
    var destination = dialog.add("dropdownlist", undefined, ["Create a new portfolio", "Add to an existing portfolio"]); destination.selection = portfolios.length ? 1 : 0;
    var nameGroup = dialog.add("group"); nameGroup.add("statictext", undefined, "New portfolio"); var galleryName = nameGroup.add("edittext", undefined, settings.galleryName); galleryName.characters = 34;
    var existingGroup = dialog.add("group"); existingGroup.add("statictext", undefined, "Existing portfolio"); var existing = existingGroup.add("dropdownlist", undefined, []); existing.preferredSize.width = 250;
    for (var p = 0; p < portfolios.length; p += 1) existing.add("item", portfolios[p].name); if (existing.items.length) existing.selection = 0;
    var makePublic = dialog.add("checkbox", undefined, "Make a newly created portfolio public"); makePublic.value = settings.makePublic;
    var note = dialog.add("statictext", undefined, "Generate the private key in PhotoView: Settings > Imports > Adobe Bridge.", { multiline: true }); note.preferredSize.width = 470;
    var buttons = dialog.add("group"); buttons.alignment = "right"; buttons.add("button", undefined, "Cancel", { name: "cancel" }); buttons.add("button", undefined, "Publish", { name: "ok" });
    if (dialog.show() !== 1) return;
    var base = trim(apiUrl.text).replace(/\/+$/, ""); var key = trim(apiKey.text);
    if (base !== "https://photoview.io" && base !== "https://www.photoview.io" && !/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(base)) { alert("For security, use https://photoview.io as the API URL.", "PhotoView.io"); return; }
    if (!key) { alert("Paste the private import key from PhotoView.io before publishing.", "PhotoView.io"); return; }
    var useExisting = destination.selection && destination.selection.index === 1;
    if (useExisting && (!existing.selection || !portfolios[existing.selection.index])) { alert("Choose an existing portfolio.", "PhotoView.io"); return; }
    if (!useExisting && !trim(galleryName.text)) { alert("Enter a name for the new portfolio.", "PhotoView.io"); return; }
    saveSettings({ apiUrl: base, apiKey: key, galleryName: galleryName.text, makePublic: makePublic.value });
    var chosen = useExisting ? portfolios[existing.selection.index] : { name: trim(galleryName.text), slug: slugify(galleryName.text) };
    var completed = 0; var failures = [];
    for (var i = 0; i < files.length; i += 1) {
      var current = files[i]; var currentName = readableFileName(current.file);
      if (current.file.length <= 0 || current.file.length > MAX_BYTES) { failures.push(currentName + ": file must be between 1 byte and 50 MB."); continue; }
      var common = '"destinationMode":' + jsonString(useExisting ? "existing" : "new") + ',"galleryName":' + jsonString(chosen.name) + ',"gallerySlug":' + jsonString(chosen.slug) + ',"makePublic":' + (makePublic.value ? "true" : "false") + ',"fileName":' + jsonString(currentName) + ',"photoTitle":' + jsonString(currentName.replace(/\.[^.]+$/, ""));
      try {
        var startBody = tempJson("{" + common + ',"fileSize":' + current.file.length + ',"fileType":' + jsonString(current.type) + "}");
        var upload = parseJson(request("POST", base + "/api/bridge/import/initiate", key, startBody, null, "application/json"));
        if (!upload.uploadUrl || !upload.reference) throw new Error(upload.error || "Upload authorization was missing.");
        request("PUT", upload.uploadUrl, "", null, current.file, current.type);
        var finishBody = tempJson("{" + common + ',"reference":' + jsonString(upload.reference) + "}");
        var saved = parseJson(request("POST", base + "/api/bridge/import/finalize", key, finishBody, null, "application/json"));
        if (!saved.ok) throw new Error(saved.error || "PhotoView.io could not save the photograph.");
        completed += 1;
      } catch (error) { failures.push(currentName + ": " + error.message); }
    }
    var message = completed + " of " + files.length + " photograph(s) published to " + chosen.name + ".";
    if (failures.length) message += "\n\nNot published:\n" + failures.slice(0, 5).join("\n");
    alert(message, "PhotoView.io");
  }

  if (BridgeTalk.appName === "bridge") {
    var menu = MenuElement.find("photoviewIoMenu") || MenuElement.create("menu", "PhotoView.io", "at the end of Tools", "photoviewIoMenu");
    var command = MenuElement.find("photoviewIoPublish") || MenuElement.create("command", "Publish selected photos…", "at the end of photoviewIoMenu", "photoviewIoPublish");
    command.onSelect = publish;
    command.help = "Publish selected finished photographs directly to a PhotoView.io portfolio. Extension v" + VERSION;
  }
}());
