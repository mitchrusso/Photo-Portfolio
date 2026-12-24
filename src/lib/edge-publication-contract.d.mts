export const OWNER: Readonly<{workspace:string; domain:string; website:string; origin:string}>;
export const routes: ReadonlySet<string>;
export function validPublication(data: unknown, route: string): boolean;
