export type Choice = { label: string; effect?: string; reply: string };
export type Conversation = {
  speaker: string;
  eyebrow: string;
  text: string;
  choices: Choice[];
};
export function conversation(id: string, stage: number, hasRelay = false): Conversation {
  if (id === "mara" && stage === 0)
    return {
      speaker: "mara",
      eyebrow: "01 / THE BLACKOUT",
      text: "The generators caught us. Seventy-two hours of fuel, give or take a bad decision. Ren can reach the valley over the emergency radio — if we wake up its auxiliary link. I need you and Iman on that. And please… come back.",
      choices: [
        {
          label: "I’ll find Iman. Keep everyone together.",
          effect: "accept",
          reply:
            "That I can do. Pick up the relay tile by the network cabinet in the Data Hall. Iman’s waiting in Auxiliary Power. Watch the visitors’ flashlights. If you need a breather, come back here or head for the lounge.",
        },
        {
          label: "What happened outside?",
          effect: "accept",
          reply:
            "The village went dark first. Some people blame us. Some need help. Don’t assume you can tell which is which by looking. The Data Hall has the relay tile Iman needs in Auxiliary Power.",
        },
        {
          label: "I was really hoping this was a drill.",
          effect: "accept",
          reply:
            "Me too. My drill biscuits are much better. Get the tile from the Data Hall, then find Iman in Auxiliary Power. Try the night vision before you cross the corridor.",
        },
      ],
    };
  if (id === "mara" && stage === 2)
    return {
      speaker: "mara",
      eyebrow: "A SIGNAL, NOT A SOLUTION",
      text: "Ren heard a rescue dispatcher. They want a head count. Eli found a family at the delivery gate, too. One of them needs medicine. If we include them, a truck might be too small. What do we tell the dispatcher?",
      choices: [
        {
          label: "Count the neighbors with us. We make room.",
          effect: "neighbors",
          reply:
            "Then they’re part of our head count. I’ll ask for a second vehicle. That means waiting longer, and I want everyone to understand why.",
        },
        {
          label: "Secure our team’s seats first. Be honest about it.",
          effect: "team",
          reply:
            "I don’t love leaving anyone waiting. But I understand. I’ll give the dispatcher both numbers, and make our team the first pickup.",
        },
        {
          label: "Ask the family what they need before we promise.",
          effect: "ask",
          reply:
            "Good. Eli will talk to them. A plan that sounds kind is no use if it’s the wrong plan. Now go sit down. The kettle is still warm.",
        },
      ],
    };
  const conversations: Record<string, Conversation> = {
    mara: {
      speaker: "mara",
      eyebrow: "HOLDING THE CENTER",
      text:
        stage >= 3
          ? "Your hands are shaking. Eli saved you a seat in the lounge. Let yourself be a person for five minutes. We’ll need that person tomorrow."
          : "I used to run a little hotel in Cebu. Funny how every crisis still comes down to towels, head counts, and telling people they’ll be okay.",
      choices: [
        {
          label: "We’ll get everyone through tonight.",
          reply: "Tonight is a good place to start.",
        },
        {
          label: "Do you believe that?",
          reply:
            "I believe we can make the next ten minutes better. I keep renewing the ten minutes.",
        },
        {
          label: "I’ll check the others.",
          reply: "Thank you. Ren forgets to eat when he’s worried.",
        },
      ],
    },
    ren: {
      speaker: "ren",
      eyebrow: "ONE STUBBORN GREEN LIGHT",
      text:
        stage >= 2
          ? "A dispatcher answered! Not a recording. An actual tired human. Also, someone unplugged the backup antenna before the outage. A mistake, maybe. I saved the maintenance note."
          : "My daughter says my job is helping computers make friends. Tonight they’re all giving each other the silent treatment. Get that auxiliary link up, and I can try the valley relay.",
      choices: [
        {
          label: "Tell me about the maintenance note.",
          reply:
            "It says “requested by client.” No name. Don’t turn a blank line into an accusation. I’ve forgotten to sign things too.",
        },
        {
          label: "How is your daughter?",
          reply:
            "At her grandma’s, in Fukuoka. She thinks I’m on an adventure. I’d like that to stay true.",
        },
        {
          label: "What is this room for?",
          reply:
            "The NOC is where we watch the facility’s systems. It helps us notice trouble; it doesn’t magically fix it. I would very much like a magic button.",
        },
      ],
    },
    iman: {
      speaker: "iman",
      eyebrow: "ONE SMALL THING",
      text:
        stage === 1 && !hasRelay
          ? "Find the green cabinet in Data Hall A. The staff corridor goes straight there. If it gets crowded, go south along the plant service aisle into Hall B, then north into Hall A. Bring the tile back here to Auxiliary Power."
          : stage < 2
          ? "The radio needs a tiny island of power, not the whole building. This training panel makes it simple: match each signal to the markings above it, then send the link. My dad taught me to fix radios. He would have hated this interface."
          : "There it is. A little island of power. The utility is still out, and the server racks stay asleep until cooling comes back. But the emergency radio gets its voice. Mara is at Reception. Go tell her the valley can hear us.",
      choices: [
        {
          label:
            stage < 2
              ? "Let’s restore the auxiliary link."
              : "I’m heading back to Mara.",
          effect: stage < 2 ? "puzzle" : undefined,
          reply: "One small thing at a time. It adds up.",
        },
        {
          label: "Are you doing okay?",
          reply:
            "My brother keeps sending voice messages I can’t download. He’s probably complaining about football. I would like to hear him complain.",
        },
        {
          label: "Why not power all the racks?",
          reply:
            "Power without cooling is a very short party. The UPS bridges interruptions; generators last longer, but fuel and heat are still limits.",
        },
      ],
    },
    eli: {
      speaker: "eli",
      eyebrow: "A SMALL KINDNESS",
      text: "I found soup, a working kettle, and a chair that only squeaks in one direction. Luxury. There’s a family outside the gate. One of the adults asked if our building ate all the electricity. I didn’t know what to say.",
      choices: [
        {
          label: "Sit down. Have soup together.",
          effect: "recover",
          reply:
            "There you go. Rest is maintenance too. The Waste Heat Spa is closed until heat recovery is back, but I have named this kettle “Spa Junior.”",
        },
        {
          label: "What did you tell them?",
          reply:
            "That buildings don’t get hungry. People do. Then I shared my rice crackers. Don’t tell inventory.",
        },
        {
          label: "You noticed anything strange?",
          reply:
            "A delivery seal was already broken this morning. Could be a rushed inspection. Could be something else. People make mistakes when they’re tired.",
        },
      ],
    },
  };
  return conversations[id] || conversations.mara;
}
export const opening = [
  {
    place: "Kyushu · 19:14",
    text: "The kettle clicks. Across the valley, every window is still lit. Ren has brought a second umbrella for his mother. Eli has already borrowed it.",
  },
  {
    place: "The valley goes quiet",
    text: "Then the lights go out. The village, the vending machines, the whole valley. For three seconds, nothing moves.",
  },
  {
    place: "Emergency power",
    text: "Then the generators begin. Mara calls from Reception. “If anybody can hear me, I’m still here.”",
  },
] as const;
export const objectives = [
  "Find Mara in Reception",
  "Restore the auxiliary communications link",
  "Return to Mara with the good news",
  "Rest with Eli in the Staff Lounge",
  "Chapter complete · A little light",
];
