# M2 implementation notes

- `src/data/campaign.ts` stores bilingual tasks, responses, flags and ending destinations. Player-readable text stays separate from WebGL and the simulation.
- `src/game/campaign.ts` owns chapter advancement, choice consequences, ending eligibility, and recovery. Its state is serialized in version 3 of the local save. Version 1 and 2 saves are migrated, and a completed opening chapter can be continued from the lounge. Day advancement explicitly sets the next morning and recalculates generator fuel using the existing time model.
- `src/ui-campaign.ts` presents scenes and epilogues through the existing modal shell. Objective markers use the same room entry data as navigation and proximity tests.
- Lower, roadside and remembered lab spaces reuse collision, map routing and positional interactions. Static wet paving and authored equipment details use the same world batches. Rain uses a small canvas overlay on the yard and terrace. The stealth beam shader and collision rules from M1.2 still apply.
- `src/data/score.ts` contains an original recurring motif and cue arrangements. Web Audio mixes music, effects and rain without network access. Existing trusted-gesture unlocking applies after reload.
- Current simplifications include one reserve allocation decision, a compact set of optional activities and epilogues, staged historical scenes in one map, and live synth cues rather than a fully produced soundtrack. The story is complete in this playable route, with further asset, animation, and pacing work remaining.
