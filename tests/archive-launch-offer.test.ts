import assert from "node:assert/strict"
import test from "node:test"
import { archiveLaunchOfferEligible } from "../src/lib/archive-launch-offer.ts"
const subscriber = { createdAt: new Date("2026-12-01"), status: "ACTIVE" }
const now = new Date("2026-12-31T15:00:00Z")
test("existing paid and complimentary subscribers qualify throughout the full offer window", () => {
  assert.equal(archiveLaunchOfferEligible(subscriber, now), true)
  assert.equal(archiveLaunchOfferEligible({...subscriber, lifetimeAccess:true, status:"CANCELED"}, now), true)
  assert.equal(archiveLaunchOfferEligible(subscriber, new Date("2027-01-30T14:59:59.999Z")), true)
})
test("offer expires at the exact Eastern deadline and does not grant future accounts access", () => {
  assert.equal(archiveLaunchOfferEligible(subscriber, new Date("2027-01-30T15:00:00Z")), false)
  assert.equal(archiveLaunchOfferEligible(subscriber, new Date("2026-12-29T23:59:59Z")), false)
  assert.equal(archiveLaunchOfferEligible({...subscriber, createdAt:new Date("2027-01-01")}, now), false)
  assert.equal(archiveLaunchOfferEligible(null, now), false)
})
test("inactive, expired, disabled, and deleted accounts cannot redeem the promotion", () => {
  for (const status of ["CANCELED","PAST_DUE","INCOMPLETE"]) assert.equal(archiveLaunchOfferEligible({...subscriber,status},now),false)
  assert.equal(archiveLaunchOfferEligible({...subscriber,status:"TRIALING",trialEndsAt:new Date("2026-12-30")},now),false)
  assert.equal(archiveLaunchOfferEligible({...subscriber,status:"TRIALING",trialEndsAt:new Date("2027-01-02")},now),true)
  assert.equal(archiveLaunchOfferEligible({...subscriber,workspace:{accessDisabledAt:now}},now),false)
  assert.equal(archiveLaunchOfferEligible({...subscriber,lifetimeAccess:true,workspace:{deletionScheduledAt:now}},now),false)
})

test("an invited returning trial can recreate its subscription and redeem only after reactivation", () => {
 const recreated = {...subscriber, createdAt:new Date("2027-01-04"), status:"CANCELED"}
 const when = new Date("2027-01-05")
 const offerEnd = new Date("2027-01-30T15:00:00Z")
 assert.equal(archiveLaunchOfferEligible(recreated,when,offerEnd),false)
 assert.equal(archiveLaunchOfferEligible({...recreated,status:"ACTIVE"},when,offerEnd),true)
 assert.equal(archiveLaunchOfferEligible({...recreated,status:"TRIALING",trialEndsAt:new Date("2027-01-10")},when,offerEnd),true)
 assert.equal(archiveLaunchOfferEligible({...recreated,status:"ACTIVE"},when,null),false)
 assert.equal(archiveLaunchOfferEligible({...recreated,status:"ACTIVE"},when,new Date("2027-01-04")),false)
 assert.equal(archiveLaunchOfferEligible({...recreated,status:"ACTIVE",workspace:{accessDisabledAt:when}},when,offerEnd),false)
 assert.equal(archiveLaunchOfferEligible({...recreated,status:"ACTIVE"},offerEnd,offerEnd),false)
})
