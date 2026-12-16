// Hotel Week, ACT II (Goonstown Story v2, C4): Days Three to Five (Mission 05 to Mission 10, Nights Three to Five). Notation: dsl.mjs.
// Written from HotelWeek/SCREENPLAY-V2-ACT2.md (its italic lines: what we see) and ACT2-LINES.csv (every spoken line, the words
// as voiced), by the C4 converter; the owner's answers of 4 Dec applied: the women in white take Dana (M07), the goose chase
// (M07-M09), the Kastell the women's car, Jenna for Mandi. Scene ids: the screenplay's, but R2.polk = M06.polk, R4.hijack =
// M07.hijack, R3.ram = M07.ram, R5.atm = M09.atm, D6.* = M10.hoang/M10.yard, ACT2.barks = M06.barks (a scene belongs to its unit).
import { scene } from './dsl.mjs';

scene('M05.wake', { title: "Rise and shine", clock: "19:40", light: "dusk", where: "room-1412", kind: "phone", note: 'the Mayor cut: he keeps gamer hours; two lines, then the lobby' }, `
> Jake wakes on top of the covers at dusk, the curtains pink with somebody else's neon. Three messages from Dana. A voicemail. The countdown reads 100:20:00.
DOUG/warm: Rise and shine, Hotel Guy. Big day at City Hall. Wear a jacket.
JAKE/deadpan: I don't own a jacket. I own a hoodie that's been to a board meeting.
> The corridor. 1413's door is open; a housekeeper stacks towels: the twin of his room. The elevator chimes: three soft notes, the last a hair flat.
JAKE: Fourteen-thirteen's still empty. Best neighbors I've ever had.
`);

scene('M05.lobby', { title: "Fur Coat, June", clock: "19:48", light: "dusk", where: "halcyon", kind: "cut", room: "hotel-lobby" }, `
// Their second meeting. She said "Hotel" to him once, under the Folsom freeway, and walked off.
MANDI/deadpan: Fourteen-twelve.
OCAMPO: I'm afraid I can't give out room numbers, miss.
MANDI: The whole internet knows your room numbers. I'm being polite.
OCAMPO: Then I'll be polite back. No. Would you like a newspaper while you don't wait?
> The elevator chimes: the same three notes. Jake: hoodie, the room's terrible coffee, hotel slippers, hair losing the war.
MANDI: Hotel.
JAKE: ...Freeway lady.
// She is already walking. He follows, because people do.
`);

scene('M05.curb', { title: "Three. Two.", clock: "19:52", light: "dusk", where: "halcyon", kind: "street" }, `
> Dusk on Geary, the neon just on. Jake's Waymo glides in, dome turning, and a grey panel van slews across its nose. The Waymo stops perfectly. Two men in black get out: the short one hard and still, the enormous one cracking sunflower seeds.
ROBOTAXI: An obstruction is blocking the vehicle. Please wait inside the hotel.
KESSLER: Phone, Hotel Guy. Three. Two.
MANDI/deadpan: Cute.
> She moves before "one". Duke laughs the whole time, delighted to be hit.
DUKE/shout: CHAMP!
DUKE: Ohh, she's fast!
DUKE: Hah... okay, okay, ow.
DUKE: Ohhh, I like her! Champ! You got a bodyguard!
JAKE/urgent: She's not my... I met her yesterday! For four seconds!
MANDI: You drive. I don't drive when I'm busy.
> Jake looks down. He has lost a slipper in the scuffle and is standing on Geary in one hotel sock. Duke has found the slipper. Duke is holding it like a trophy.
JAKE: You just fought a man in those.
MANDI/deadpan: I fight in heels, Hotel. You drive in socks.
> A white MEGA 7 at the kerb: low, silent, all electric.
JAKE: Whose car is this?
MANDI: My best friend's. Don't scratch it, she'll invoice you.
`);

scene('M05.chase', { title: "Left", clock: '19:54', light: 'dusk', where: "halcyon", kind: "chase" }, `
> In motion. Jake drives; Jenna leans out of the passenger window, coat flaring.
JAKE: It thinks you're Lucy.
MANDI: Everybody wants to be Lucy. Drive.
JAKE/urgent: Okay. Okay. Who are you?
MANDI: Left.
JAKE: That is not a name.
MANDI: It's an instruction. Left. The van's on us.
JAKE: Why are you helping me?
MANDI: I'm not helping you. I'm keeping you. Those men want your phone, and so do I, and I asked nicer.
JAKE: You did not ask nicer.
MANDI/deadpan: I didn't hit you.
JAKE: Chat, I've been carjacked by a woman in a fur coat. In June.
MANDI: It's not a fur coat. It's a personality.
MANDI: Tire.
MANDI: That's one.
JAKE/shout: You have a gun?
MANDI: I have a permit. From out of state.
JAKE: Is that valid here?
MANDI/deadpan: It's valid on tires.
MANDI: Hold it steady, Hotel.
MANDI: Nice.
JAKE: Okay. Okay. Where am I taking you?
MANDI: Where were you going?
JAKE: The hospital, Pine and Franklin. To see the man who got shot.
MANDI: Fourth floor.
JAKE: How do you know it's the fourth floor?
MANDI: They put the shot people on four. Everybody knows that.
JAKE: Nobody knows that.
MANDI: Drive, Hotel.
`);

scene('M05.victor', { title: "The avocado man", clock: "20:10", light: "dusk", where: "hospital", kind: "cut", room: "hospital-room" }, `
> Victor propped up, his shoulder strapped, a crossword on the blanket he hasn't touched.
VICTOR: You're the avocado man.
JAKE: I'm the avocado man.
VICTOR: You should go and enjoy your vacation.
JAKE: People keep telling me that. What records, Mr. Reyes?
VICTOR: Every month a man comes. A security company. A "safety subscription". Four hundred. Then six. Then nine.
JAKE: And you paid.
VICTOR: I paid. And I wrote it down. Every payment, every name, every plate. Mine, and eleven other stores.
VICTOR: And a letter, every month, for the man the money went up to.
JAKE: What letter?
VICTOR/hushed: C.
JAKE: Where's the book now?
VICTOR: They took what I let them find.
JAKE: Do you trust the police?
VICTOR: Some of them.
VICTOR: There's a girl down there in a white coat. In June. Tell her to eat something.
// The ward ends at the window. The gray van is at the hydrant.
`);

scene('M05.corridor', { title: "Our grocer", clock: "20:24", light: "dusk", where: "hospital", kind: "call", note: 'the Mayor cut: Doug rings in the middle of the chase and never raises his voice' }, `
DOUG: How's our grocer?
JAKE: How do you know where I am?
DOUG: It's my job to know where my witness is. Come to City Hall. I want you to see how the sausage gets its permit.
DOUG/warm: It's a jacket occasion, Jake. Did you find a jacket?
`);

scene('M05.car', { title: "Morphine", clock: "20:18", light: "dusk", where: "hospital", kind: "ride" }, `
MANDI: How was he?
JAKE: He said to tell the girl in the white coat to eat something.
MANDI/deadpan: Morphine.
JAKE: That's what I said.
`);

scene('M05.hearing', { title: "A better San Francisco", clock: "20:35", light: "night", where: "city-hall", kind: "cut", room: "rotunda" }, `
> The evening session. Two hundred on folding chairs. Among the uniforms by the wall stands a man with a heavy jaw and a scar through one eyebrow. Mercer. Jake comes in at the back in one slipper.
CHAIR: The committee will hear public comment. Two minutes each, please, and I will hold you to it.
ROSA: I have a flower shop on Ellis, next to Reyes Market. I want my street safe. I also want to stop paying a man every month to tell me it's safe. Both things.
ADVOCATE: If you are buying safety from a private company, you need to know who checks that company. Right now the answer is the company.
CHAIR: Chief Che has asked to address the committee.
CHE: Thank you, Madam Chair. People want to walk to their cars without doing arithmetic.
CHE: So this morning I've asked Inspector Elena Park to review our task force, top to bottom.
CHE: Nobody in this city should have to wonder who watches the watchmen. We do. Breathe easy.
CHAIR: Mr. Price. Two minutes. And Supervisor Lam asks me to remind you the number is forty million a year.
PRICE: Nobody here wants to pay for safety twice. I don't either. But the alternative isn't free, it's fear. Fear is the most expensive thing a city can buy.
`);

scene('M05.park', { title: "A fifth line", clock: "20:50", light: "night", where: "city-hall", kind: "cut", room: "rotunda" }, `
PARK: Elena Park. I investigate things the department would rather I didn't. You were at Reyes Market.
JAKE: I already gave a statement. To Detective Doug.
PARK: I've read it. It's four lines long. If you remember a fifth, call me directly.
JAKE: Your Chief just announced you on television.
PARK: He did. Think about why a man tells the whole room where he's going to look.
> Across the rotunda Doug is watching, still smiling at a supervisor. Only his eyes change.
`);

scene('M06.ask', { title: "Come home", clock: "21:20", light: "night", where: "halcyon", kind: "call" }, `
> Jenna drives one-handed in the rain with the Goon Squad on the bumper. On her dash, a police-scanner app murmurs.
DANA: Come home tonight. We need to talk.
JAKE: Am I in trouble?
DANA/warm: Bring an appetite.
JAKE: That's what people say right before you're in trouble.
DANA: Then bring an appetite and a lawyer.
DANA: Whose engine is that? That's not a robot.
JAKE: A friend is driving me.
DANA: You don't have friends who drive. You have friends who send links.
MANDI/deadpan: He has one now.
DANA/warm: Bring her an appetite too.
`);

scene('M06.polk', { title: "Polk Street Drive-By", clock: "21:30", light: "night", where: "polk-block", kind: "chase" }, `
DISPATCH: All units, shots fired, Polk and Clay. Multiple storefronts. Black SUV, no plates.
MANDI: Switch.
JAKE: We're in traffic.
MANDI: We're at a light. Switch.
> Cut: they've swapped seats. Jake at the wheel in his socks. Ahead, the Kastell, and Duke's arm out of the window.
DUKE: Polk Street, champ! Shop local!
JAKE/shout: He's shooting the shops! Why is he shooting the shops?
MANDI: Look at the windows. Past due. Every one.
JAKE: That was a person's window!
MANDI: Tire. ... Tire. ... Run-flats.
JAKE: Is that bad?
MANDI/deadpan: It's expensive. I paid for them.
> The Kastell stops dead at the red at Pacific. It waits for the light. The driver's window comes down: Jay, unmasked, driving gloves, looking back at them in his mirror.
JAY/warm: Hi, Jenna.
> Jenna gets out. Heels into the glass. She walks into the middle of Polk with the neon on her and takes the sunglasses off.
MANDI: You never could wait for a green, Jay.
JAY/deadpan: Green.
> Two taps on the roof. And the Kastell throws itself round and comes back for them.
JAKE: You know him?
MANDI: Back home. He owes me rent.
JAKE: How much rent?
MANDI/deadpan: All of it.
> D4. A gloss-black unmarked coupe glides up: the twin of a car Jake hasn't bought yet. Doug is first on scene. He crouches in the glass and palms three brass casings into his coat while two uniforms string tape.
DOUG: Oakland beef, passing through. Nobody's hurt. Tape it, and let these people close up.
> He straightens and sees the white coat across the glass.
DOUG: That coat again.
MANDI: That badge again.
DOUG/warm: Hotel Guy. A crime scene every day this week. People are going to talk.
JAKE: I was going to dinner.
DOUG: Then go. Your wife's been cooking since seven.
> Jake looks at him: how does he know that? The clock on the dash: 21:50. Forty minutes late.
`);

scene('M06.dinner', { title: "Thirteen more years", clock: "21:55", light: "golden", where: "jake-house", kind: "cut", room: "kitchen" }, `
> The table laid properly for once, a candle, dinner forty minutes past its best. Rain on the window. Dana at the stove with her back to him.
DANA: You're forty minutes late and you smell like broken glass.
JAKE: Polk Street was... there was a...
DANA: Sit. Eat the broccoli first, I'm watching.
JAKE: The hotel bed's too soft. I sink. I wake up at the bottom of it.
DANA/tease: Good. Then you'll come home.
// PLANT for M07.polk: "The bed's too soft. Like yours."
JAKE: Something is wrong with it, Dana. All of it. I can't prove it yet.
DANA: You can't fix everything you walk past.
JAKE: I didn't walk past it. I was buying your broccoli.
> She slides an ultrasound photograph across the table, face down, and turns it over with one finger.
JAKE: What am I looking at?
DANA: I was going to wait until your week was over. I wanted you to have it. Then you started coming home smelling like a patrol car.
JAKE: Dana.
DANA: I'm pregnant.
~ 1.2
> The fridge hums. The rain ticks on the sill.
DANA: It's a boy.
> Jake cries. For a moment the city, the case and the countdown are gone.
JAKE: Thirteen years from now he'll be thirteen.
DANA: That's how it works, yes.
JAKE: No. He'll be old enough to play the next one with me.
DANA: That's the first thing you thought?
JAKE: It was the second. The first one didn't have words.
DANA/warm: Fourteen weeks. I've been counting.
// PLANT for M09.puzzle: "Fourteen weeks. Thirteen more years."
`);

scene('M06.video', { title: "Send it to me", clock: "22:15", light: "night", where: "jake-house", kind: "cut", room: "kitchen" }, `
JAKE: I'll cancel the hotel. Tonight. I'll check out, I'll come home, I'll...
DANA: You will not.
DANA: You waited thirteen years. I'm not going to be the reason you gave it up. Not this, not anything. That's not the deal we made.
DANA/warm: Just remember you've got passengers now.
> He shows her the four seconds. Chin on her fist.
DANA: Send it to me.
JAKE: Why?
DANA: Because you lose things. Send it.
> She freezes the frame and pinches it bigger. The jaw. The scar.
JAKE/hushed: I've seen him. City Hall. Today. He was standing behind Doug.
DANA: You call the inspector. Not him. Her.
DANA: And your Mr. Price. I read filings for a living, Jake. Give me one night with his.
// PLANT for M07.rule3: "Four buildings. I'm not in any of them." (and Act III's "four buildings")
> He uploads the clip to Park's evidence page. His phone lights: DOUG. For the first time, he lets it ring.
DOUG/warm: Jake. It's me. Call me back.
> Fade on the ultrasound between the plates.
`);

scene('M06.door', { title: "A getaway driver", clock: "22:25", light: "night", where: "jake-house", kind: "street" }, `
DANA: Who's in the coat?
JAKE: My driver.
DANA/deadpan: You have a driver.
MANDI: He has a getaway driver, ma'am.
DANA/hushed: I like her. I don't like that you need her.
// The game's most dangerous alliance, planted the night before it's tested: Dana sees Jenna; Jenna sees Dana. Tomorrow night Dana is gone.
`);

scene('M06.tail', { title: "Engine on", clock: "22:28", light: "night", where: "jake-house", kind: "chase", note: 'the Mayor cut: the car exists now, and it wants to be followed' }, `
MANDI: That car's been at the end of your block since we got here. Engine on. Nobody's looked at a phone.
JAKE: That's what Dana says about people who are watching you.
MANDI: Your wife's smart. Follow it.
JAKE: I'm following it. I'm following it at a respectful distance.
MANDI/deadpan: Respect him less.
JAKE: He keeps slowing down for us. That's considerate.
MANDI: Nobody's that considerate.
`);

scene('M06.yard', { title: "Welcome to Goonstown", clock: "22:40", light: "night", where: "goon-yard", kind: "street" }, `
> A hand-painted sign on the fence, edited with spray paint: WELCOME TO GOONSTOWN. The gate rolls shut behind them. Duke steps out of the shed cracking seeds and pulls the mask down over his grin.
DUKE/shout: Ohh, it's the fur coat! Round one, let's go!
> On the last exchange she rips the mask off his head. He's delighted.
DUKE/shout: Hah! She took my mask! Somebody get my mask!
DUKE/warm: Champ! Nice driving Thursday! You took that ramp like a pro!
JAKE: Thursday.
MANDI: What happened Thursday?
JAKE: I chased him. For Doug. In Doug's car. He was in the van.
DUKE/warm: Best day of my month, champ.
`);

scene('M06.debut', { title: "I'm done sending boys", clock: '22:50', light: 'night', where: "goon-yard", kind: "street" }, `
> Headlights swing into the yard: the grey panel van. Jay at the wheel, unmasked, gloves. It rolls in at walking pace and stops a foot from Jenna's knees. Behind her, out of the wrecks, Kessler steps forward with a tire iron.
JAY/deadpan: Kessler. Pull off. I'm done sending boys.
> Kessler stops. He doesn't count.
MANDI: Hi, Jay.
JAY: Jenna.
MANDI: Where's your big black car?
JAY: Not mine anymore.
> Jay taps the van's roof twice. And from the dark at the back of the yard, two taps answer: a gloved hand out of a window, on the roof of the black G-Wagon nobody has looked at all fight. The Kastell's headlights come on.
JAKE/hushed: Jenna. Was that there the whole fight?
MANDI: The whole fight.
> The Kastell rolls forward at walking pace. Its driver's window is down. The driver reads the sign on the fence, flat, like a teacher reading a name off a list.
WHITEOUT: Welcome. To. Goonstown. ... Two o's. Somebody's proud.
> Duke picks up his mask, and for once doesn't put it on. He backs behind a wreck.
DUKE/hushed: I'm gonna... I'm gonna go stand over here, champ.
> In the back window, a grin through the bottom hole of a white mask. She rolls her shoulders.
ROCKY/warm: Hi, Jenna.
> Jenna's hand stops halfway to her coat.
> The third one turns a coin across her knuckles, looking at Duke's split lip.
STITCH: That lip's three stitches. I'll put it on Jay's account.
> The Kastell glides past the MEGA 7, close enough to touch. In its side mirror the driver's mask looks back at Jake.
WHITEOUT: Tonight's a rehearsal.
> Gone into the dark under the freeway. Jay's van follows it out. Following.
> On the MEGA 7's hood, dead centre: one perfect avocado.
JAKE: Was that there before?
MANDI/hushed: No.
`);

scene('N3.ritual', { title: "Night Three", clock: "00:40", light: "lobby-bar", where: "halcyon", kind: "ritual" }, `
OCAMPO/hushed: Your friend's been here an hour.
DOUG: You didn't pick up.
JAKE: I was having dinner with my wife.
DOUG: Good. A man should. Sit.
DOUG: Is that what I think it is? Look at that. Congratulations, Dad.
JAKE: Thank you.
DOUG: Boy or girl?
JAKE: We're keeping that to ourselves.
DOUG: Sure. Family is private.
DOUG: This isn't, though. Somebody posted it. You, walking out of a crime scene with the cameras under your arm.
JAKE: You asked me to carry that.
DOUG: I know I did. I'm not threatening you, Jake. I'm explaining how this looks.
DOUG/warm: Get some sleep. It's a boy, by the way. I can always tell.
> Doug leaves forty percent. At the far end of the bar, sunglasses on at one in the morning, Jenna has been there the whole time.
MANDI: He didn't guess, Hotel. Somebody told him.
> The piano misses its note again.
MANDI: He misses the same note every time.
JAKE: Every night. Same song, same note. I've started waiting for it.
> Upstairs. 1413's door is shut now, and on its handle hangs a DO NOT DISTURB sign: the same sign as the one that made him famous. Outside it, a room-service tray under a silver lid.
> He checks the corridor both ways before he closes his own door. The countdown: 95:00:00.
`);

scene('M07.ride', { title: "One last ride", clock: "19:40", light: "dusk", where: "halcyon", kind: "ride" }, `
// The owner's beat: "one last ride" is the cover. While Jake is in this car, Dana is taken. Every reassuring thing Doug says in this scene is happening at the same time as the thing it denies.
DOUG/warm: One last ride.
JAKE: I'm done riding, Doug.
DOUG: Mercer's in trouble. The young guy you saw at City Hall. He's about to do something stupid, and you have the wrong idea about him, about Reyes, about all of it.
DOUG: One night and I clear it up. I had a unit drive past your house, by the way. Twice. Dana's car was in the driveway. You're welcome.
> Doug hands him a coffee. In motion. Doug drives slowly, windows up.
DOUG: Your friend in the coat is three cars back.
JAKE: She's not my friend. She's my driver.
DOUG: Everybody needs one.
DOUG: Drink your coffee.
`);

scene('M07.hijack', { title: "The Ironbay Hijack", clock: "19:52", light: "dusk", where: "soma-building", kind: "chase" }, `
DISPATCH: All units, Ironbay Armored truck taken at Fourth and Brannan. Grey panel van escorting. Four-David, you're closest.
DOUG: Four-David. Rolling.
JAKE: That's the van. Doug, that's the van from Thursday!
DOUG: I see them, Jake. Seat belt.
THE VOICE: Detective. Don't catch them. Be seen.
DOUG/hushed: Understood.
JAKE: Understood what?
DOUG: Dispatch.
DISPATCH: Four-David, confirm your location.
DOUG: Fourth and King. Eyes on.
JAY/deadpan: You trying to catch me, Doug?
DOUG: Lane.
RUIZ: Four-David, Eleven-Adam. I can box him at Third. Say the word.
DOUG: Hold, Mateo. Civilians on the bridge.
JAKE: What civilians? There's nobody on the bridge.
DOUG: There's always somebody on a bridge, Jake.
JAKE/urgent: You're right next to it. You could just... you're RIGHT next to it!
DOUG: It weighs eleven tons, and I've got a witness in my passenger seat. Sit back.
JAKE: Chat, he's driving beside it. He's escorting it. Chat, are we escorting it?
DISPATCH: Four-David, say again your twenty.
JAY: Back off. Lights.
> The rail crossing at Mission Bay. The arms come down, the bells start, and a freight train fills the frame. The truck and the van are already over. Doug brakes, gently.
DOUG: Four-David. Lost visual. Train.
JAKE: You stopped for a train.
DOUG: Trains don't stop for me.
`);

scene('M07.taking', { title: "Dana says you're late", clock: "20:00", light: "dusk", where: "soma-building", kind: "call" }, `
> The train is still going by. Jake's phone: DANA. Her photo: the broccoli floret.
JAKE/warm: Hey. I was going to call you after...
> A masked woman fills the screen.
ROCKY/warm: Hi, Hotel.
ROCKY/warm: Dana says you're late.
ROCKY: Say hi, Dana. One line. House rules.
DANA: Tell him I'm fine. They brought me dinner. Avocado on toast, under a little silver lid.
ROCKY: That's your one.
OCAMPO: How long now?
WHITEOUT: Rule one. No badges. Except the one already in your car.
WHITEOUT: Phone on. Volume up. We'll call.
ROCKY: Bye, Hotel.
> The call ends. His wallpaper comes back: the broccoli.
~ 1.2
JAKE: That was Dana. That was my... they're in... that was Dana.
JAKE: "Except the one already in your car." How do they know you're in my car?
DOUG: Because they're good, Jake. So we're going to be better.
`);

scene('M07.leash', { title: "A leash with a speaker on it", clock: "20:04", light: "dusk", where: "soma-building", kind: "street" }, `
> The white MEGA 7 pulls up alongside, window down.
MANDI: I just watched him not catch a truck for nine minutes. Get in.
DOUG: Miss. Good. He needs a driver, and I need him on a radio.
> He presses a handheld police radio into Jake's hand.
DOUG: Channel nine. Nobody else is on it. I'm going to the house. I say go, you go.
MANDI/deadpan: He's giving you a leash with a speaker on it.
JAKE: They have my wife, Jenna.
> She looks at him over the sunglasses. She opens the door.
MANDI: Then stop standing in the road.
`);

scene('M07.replay', { title: "Paid twice", clock: "20:06", light: "dusk", where: "soma-building", kind: "chase", note: 'the Mayor cut: played at the wheel, inside the six minutes' }, `
DOUG: Hotel Guy. I'm at your house. Door's shut, no struggle. Her keys are on the hook. Her tea's still warm.
DOUG: She walked out, Jake. Somebody walked her out. Units have the black SUV from Polk northbound on the Embarcadero. Ferry Building. Six minutes. Go.
MANDI: He talks over her.
> Jake mirrors the recording to the MEGA 7's screen, at eighty. Jenna stops it on the grin.
JAKE: I screen-record everything. It's a streamer thing.
MANDI: Ponytail? Grins like she's getting paid twice?
JAKE: You know her?
MANDI: From back home. Everybody on my block knew her. Jay found her. Of course Jay found her.
JAKE: Avocado. A silver lid. Dana doesn't say things for no reason. She's telling me something.
`);

scene('M07.sixmin', { title: "Six minutes", clock: "20:06", light: "dusk", where: "soma-building", kind: "chase" }, `
JAKE: Six minutes. Mission Bay to the Ferry Building in six minutes.
MANDI: You signal for every lane change.
JAKE: It's the law.
MANDI/deadpan: It's a rumor.
JAKE: Who takes a pregnant woman? Who does that?
MANDI/hushed: People who want you to drive exactly like this.
DOUG: Hotel Guy, status.
JAKE: Two minutes out.
DOUG: Stay on the Embarcadero. Don't take Third.
MANDI: Take Third.
JAKE: He said don't take Third.
MANDI: That's why.
JAKE: Sorry! Sorry! Sorry!
MANDI: Don't brake. Never brake.
`);

scene('M07.ram', { title: "Embarcadero Ram", clock: '20:14', light: 'night', where: "bakery-embarcadero", kind: "chase" }, `
ROCKY/warm: Farmers' market! I love a farmers' market!
DUKE/scared: Rocky. Rocky, those are strollers.
ROCKY: Then hold on, Dukey.
DUKE: I want to get out.
DISPATCH: All units, vehicle driving at pedestrians, Embarcadero at Market. Ferry Building.
MANDI: He's going for the stalls. Cut him off. Put him in the pile.
JAKE: Put him in the... how do I put a car in a pile?
MANDI: Hit him where it's expensive.
MANDI: Hit him.
ROCKY: Again, Jaaake! Again!
JAKE: That's a produce truck! I'm sorry, produce truck!
> Success: the Kastell is wedged nose-in between a produce truck and two cabs, a hundred feet short of the stalls. Two taps on the roof from inside. Rocky reverses out with a scream of metal and they're gone up Market.
DUKE: Champ! Tell her to let me OUT!
> On the hood of a parked hatchback by the stalls: a white cake box with a bakery ribbon. From inside: tick, tick, tick.
JAKE: Jenna. There's a box. It's ticking. Why is it ticking?
> Jenna lifts the lid with one finger. A cheap kitchen timer shaped like a tomato, ticking down. Beside it, one perfect avocado.
> Ding.
~ 1.0
MANDI/deadpan: It's a timer.
JAKE: It's a TIMER.
MANDI: It's a joke. She wants you to know she's funny.
JAKE/hushed: It's ripe. It's perfect.
> Across the plaza the phones are up: dozens, all on the man holding an avocado beside a dented white MEGA 7. (FEED, set-piece only: "HOTEL GUY AT THE FERRY BUILDING???", "why is he holding an avocado", "bro is at EVERY crime scene")
`);

scene('M07.lucy', { title: "The other door", clock: "20:26", light: "night", where: "bakery-embarcadero", kind: "chase", note: 'the Mayor cut: taken at the wheel, police behind' }, `
LUCY: Two things. The door. And the other door.
MANDI: There were men.
LUCY: There are always men, babe. And the car tells me where it's been. Stop taking it to crime scenes.
MANDI: Then stop lending it to me.
LUCY: Never.
// T2 plant kept alive: the car tells Lucy where it's been. (And somebody else.)
`);

scene('M07.park', { title: "Are you driving", clock: "20:28", light: "night", where: "bakery-embarcadero", kind: "chase", note: 'the Mayor cut: the bakery is a phone call on the run' }, `
PARK: Jake. It's Park. You're the most filmed man on the Embarcadero. Are you driving right now?
JAKE/scared: No!
JAKE: Does Doug know you're looking?
PARK: He knows someone's asking questions. Last night he showed you a photograph. That's a man checking whether you'll fold. Don't get in his car again.
> He got out of it an hour ago. He doesn't say so.
JAKE: What if he doesn't ask?
PARK: He always asks. That's how he keeps his hands clean.
PARK: Where's Dana tonight?
JAKE: Her sister's.
PARK: Okay.
`);

scene('M07.polk', { title: "Rule two", clock: "20:40", light: "night", where: "polk-block", kind: "chase" }, `
ANCHOR/warm: The internet's favorite hotel guest was spotted at the Ferry Building tonight, minutes after a black SUV drove into the farmers' market. He was holding, of all things, an avocado.
DOUG: Hotel Guy. Patrol has the black SUV on Polk, northbound from Sutter. Go.
> Jake's phone, on the dash mount: DANA. A masked woman, a gloved hand, the phone moving. Whiteout. She reads.
WHITEOUT: Rule two. Polk Street. Tow-away, seven to nine. Two-hour parking, nine to six.
WHITEOUT: Look in the window you broke last night.
JAKE: I didn't break any...
> The mannequin. The coat.
JAKE/hushed: That's her coat.
WHITEOUT: Dana. One.
DANA: The bed's too soft. Like yours.
WHITEOUT: Rule two, part two. Catch us.
> Down the block, the Kastell pulls out of a two-hour space. It signals.
WHITEOUT: Stop. ... Stop. ... Ped crossing. ... Yield.
JAKE: She's reading the signs. She's reading them to me.
MANDI: She's telling you she has time.
ROCKY: Go faster, Jaaake.
MANDI: Tire. ... Run-flats. Of course.
MANDI: Forget the tires. Get me next to her.
JAKE: Next to her? She's doing twenty-five!
MANDI: Then do twenty-five. Beside her. Hold it.
JAKE: Chat, I'm losing a car chase to someone doing the speed limit.
MANDI: Too far. Again.
MANDI: Hold it. Hold it. Don't you dare brake.
MANDI: Got them. Two faces and a paper plate taped in the back window.
WHITEOUT: Smile, Rocky. We're being filmed.
ROCKY/warm: Hi, Jenna!
MANDI: Nothing. Tinted glass and my own face.
WHITEOUT: Car wash. Exit only. ... Enter anyway.
> The Kastell rolls into an automatic car wash. Jake follows. Brushes, foam, a wall of soap on the windshield. When they come out of the dryer, the Kastell is gone. The attendant waves them through: PAID. On the drying belt, one avocado.
MANDI/deadpan: She paid for our wash.
JAKE: Somebody always pays up front.
// 'polkClip': if true, the clip of the two of them and the paper tag is on Jenna's phone. Act III: Jake shows it to Park.
`);

scene('M07.lombard', { title: "Soft beds", clock: "21:05", light: "night", where: "lombard", kind: "ride" }, `
DOUG: Hotel Guy, what did she say? The wife. What did she say?
JAKE: "The bed's too soft. Like yours."
DOUG: Soft beds. Motels. Lombard's all motels. I've got units on the strip now. Go.
> The top of the crooked block. No units. A row of parked cars, and every one of them has somebody in it.
DOUG: Units are clearing the rooms now, Hotel Guy. Stand by.
MANDI/hushed: Liar.
`);

scene('M07.rule3', { title: "Rule three", clock: "21:08", light: "night", where: "lombard", kind: "chase" }, `
> The MEGA 7's own speakers: DANA calling. It answers itself.
STITCH: Hello, Jake. I'm the one who checks on her. One-eighteen over seventy-six. Better than yours, probably.
STITCH: She's eaten. She's been rude to all three of us. I'm told that's normal.
STITCH: Her phone has a video on it. Four seconds. I haven't deleted it. Yet.
WHITEOUT: Rule three. Glass house, Sea Cliff. Ten o'clock. Drink what you're handed.
JAKE: What's in it?
STITCH: Something that makes you honest. Then something that makes you sleep.
// PLANT for M08.tray: the honest part is what happens to Price.
JAKE/angry: What do you WANT?
WHITEOUT: You, on camera. Every rule puts you on somebody's phone. By Tuesday you'll be the most filmed man in the Yay Area.
WHITEOUT: Dana. One.
DANA: I read his filings, Jake. Four buildings. I'm not in any of them.
STITCH: Fifty minutes, Jake. I'm counting.
DOUG: Hotel Guy. I heard. Price has four properties; I'll have units on every one of them tonight. You go to the party. You do what they say.
MANDI: He wants you at the party.
JAKE: THEY want me at the party.
MANDI: Same party.
`);

scene('M07.seacliff', { title: "Same party", clock: "21:30", light: "night", where: "glass-house", kind: "ride" }, `
MANDI: You're going to drink it.
JAKE: They have my wife.
MANDI: Then I'll be outside. In the dark. Engine on.
JAKE: Doug's on our side.
MANDI/deadpan: Doug's on Doug's side. Fix your collar.
`);

scene('M08.reception', { title: "The glass house", clock: '22:00', light: 'night', where: "glass-house", kind: "cut", room: "glass-house" }, `
> Donors, contractors, officials, off-duty police. A string trio. Doug meets him at the door as if he'd been invited by a friend.
DOUG: Everyone, this is Jake. Technology entrepreneur. He wants to understand public safety.
JAKE: I really just want to understand the canapes.
PRICE: Jake. You came. Doug said you might be... reluctant.
JAKE: Doug says a lot of things.
PRICE/warm: He does. And most of them come true.
> A waiter. Doug takes two glasses and hands one to Jake without looking at him. Jake's phone buzzes once in his pocket: a photo of a tomato-shaped kitchen timer. He looks at the glass. He looks at Doug.
JAKE: To public safety.
DOUG/warm: To it.
> (20:30 The light in the room slides a few degrees, then a few more.)
JAKE: Is it hot in here? It's hot in here. Is the floor... is the floor supposed to do that?
`);

scene('M08.terrace', { title: "Three voices", clock: '22:50', light: 'night', where: "glass-house", kind: "cut", room: "glass-house" }, `
MERCER: He looked right at me, Doug. The hotel guy. At City Hall he looked right at me.
DOUG: He looked at four hundred people. It's being managed.
MERCER: I shot a grocer!
PRICE: Keep your voice down. I paid for a conversation with that old man. A conversation.
PRICE: I got a shooting on the evening news the same week as my contract.
DOUG: And I got there in ninety seconds, and I've had the only witness in my passenger seat for four days. Nolan. Ray. It's being managed.
PRICE: Then manage it before the signing. After that I don't know either of...
THE VOICE: Nolan. Breathe out slower than you breathe in.
THE VOICE: Detective. The witness is behind the curtain on your left. He has been for a minute and a half. The house cameras are very good.
JAKE/hushed: Two Dougs. There's... there's two Dougs.
`);

scene('M08.door', { title: "There's two of you", clock: "22:58", light: "night", where: "glass-house", kind: "cut", room: "glass-house" }, `
MERCER: You're him. Why are you looking at me like that?
JAKE: I'm not. There's two of you.
MERCER: What did you hear?
MERCER/urgent: It wasn't supposed to... you don't know what he's like. Just tell me what you heard. Just tell me!
`);

scene('M08.fight', { title: 'The door', clock: '22:58', light: 'night', where: 'glass-house', kind: 'fight' }, `
JAKE/urgent: I didn't hear anything! I was looking at the water!
JAKE/urgent: Okay, I heard a little!
JAKE/shout: Chat! If I die, it was the guy in the nice shoes!
`);

scene('M08.escape', { title: "Stopping for a red light", clock: '23:08', light: 'night', where: "robotaxi", kind: "taxi" }, `
ROBOTAXI: Please fasten your seat belt.
JAKE: Go. Go! He has a gun!
ROBOTAXI: Stopping for a red light.
JAKE: It's red for everybody! It's red for HIM!
ROBOTAXI: For your safety, please remain seated.
ROBOTAXI: A vehicle is following closely. Driving cautiously.
JAKE: Don't drive cautiously! Drive... incautiously! Chat! Chat, tell it to drive incautiously!
`);

scene('M08.ditch', { title: "The ditch", clock: '23:12', light: 'night', where: "ditch", kind: "street", note: "the Act II bonus set piece: the robotaxi stopped at the red, Mercer on foot, Jenna's white car through his" }, `
MERCER/urgent: Just talk to me! Hotel Guy! I only want to talk!
> From the cross street, the white MEGA 7, no lights, at full boost, T-bones Mercer's empty car into the crosswalk. Mercer dives. Glass rains on the Waymo's hood.
ROBOTAXI: An incident has occurred nearby. Please remain calm.
MANDI: Hotel. Get in the car.
JAKE: I'm in a car.
MANDI/deadpan: Get in a car that commits crimes.
JAKE/urgent: App. App, pull over. Pull over!
ROBOTAXI: Pulling over. Please wait for traffic to pass.
MANDI: I am traffic.
> Jake falls out of one car and into the other.
ROBOTAXI: Your trip has ended. Thank you for riding. Remember your belongings.
`);

scene('M08.getaway', { title: "A car that commits crimes", clock: "23:14", light: "night", where: "halcyon", kind: "ride" }, `
JAKE/hushed: I left my belongings. I think I left my legs.
MANDI: Talk to me. What did you hear?
JAKE: Price. And Mercer. And Doug. And another Doug.
MANDI: There's one Doug.
JAKE: There was a Doug in a phone. A softer Doug. He told Price to breathe. He knew where I was standing.
MANDI: Did you get it?
JAKE: I got forty seconds of my shoe. It's a good shoe. It's a really good shoe, Jenna.
JAKE: They made me drink it. They knew he'd hand it to me.
MANDI: Who handed it to you, Hotel?
JAKE: ...Doug.
MANDI: Say that again tomorrow, when you're sober.
MANDI: Where do you want to go?
JAKE: Home. No. Not home, they know home. The hotel. Fourteen-twelve. Nobody gets past Ocampo.
MANDI: That's the first place they'll look.
JAKE: Okay.
// Dramatic irony for the replay: "The hotel. Fourteen-twelve." Dana is on the other side of its wall.
`);

scene('M08.curb', { title: "A lot of coat for June", clock: '23:30', light: 'night', where: "halcyon", kind: "street" }, `
> Doug's black coupe is already there. Doug leans on it as if he's been there an hour.
DOUG/warm: There he is. Thank you, miss. I'll take it from here. Police.
MANDI: He's with me.
DOUG: He's with the department, ma'am. Everybody is, eventually. That's a lot of coat for June.
MANDI/deadpan: That's a lot of badge for a Saturday.
DOUG: You've got a man's car on your bumper. Want me to take a look at it, or do you want to drive away while I don't?
JAKE/hushed: Go. Jenna. Go.
> She goes. At the corner she says his plate out loud, once, to memorise it.
`);

scene('N4.ritual', { title: "Night Four", clock: '02:00', light: "late-night-smear", where: "halcyon", kind: "ritual" }, `
> (01:00 He has lost three hours. The phone says 01:00. The last time he looked it said 21:44.)
OCAMPO: Mr. Fourteen-twelve? How long...
> Ocampo stops. He doesn't finish. He looks down at his desk.
> The corridor. 1413's sign. The TV behind its door.
JAKE: My neighbors are watching me on TV.
DOUG: Everybody's watching you, Hotel Guy.
DOUG: There he is. Easy. Easy, Hotel Guy. I got you.
JAKE: You... the coffee...
DOUG: You had a big night. Let's get you horizontal.
> Black. Fragments: Doug holding Jake's phone to Jake's face to unlock it. Doug's thumb on the screen. A glass of water on the nightstand.
DOUG/hushed: Sorry, Hotel Guy. Sir wants it clean.
> The door closes softly. In the corridor Doug stands for a moment between 1412 and 1413. Then he walks to the elevator. The chime.
`);

scene('M09.note', { title: "Hydrate", clock: "19:50", light: "dusk", where: "room-1412", kind: "explore" }, `
JAKE/hushed: "Hydrate. D."
JAKE: Okay. Okay. Where's... where is it. Where is it.
> Forty-one missed calls. The robbery video is gone from his phone, gone from his cloud. He sees the tray. He lifts the lid.
JAKE/hushed: I didn't order room service.
JAKE: "Under a little silver lid."
// The FT1 clue lands on the right object and the wrong conclusion: he reads it as "they can get into my room", not "she's in this building".
`);

scene('M09.news', { title: "A wanted man", clock: "19:54", light: "night", where: "room-1412", kind: "cut", room: "hotel-room" }, `
ANCHOR: The man the internet calls Hotel Guy is now at the center of an investigation into a string of Tenderloin robberies.
ANCHOR: Here he is leaving Reyes Market, minutes after the shooting, with the store's security recorder under his arm.
ANCHOR: Residents have a name for the crew in the black SUV: the Goon Squad. Police are calling it a task-force matter.
`);

scene('M09.doug', { title: "How's the head", clock: "20:03", light: "night", where: "halcyon", kind: "chase", note: 'the Mayor cut: taken at the wheel' }, `
DOUG: How's the head?
JAKE: You drugged me.
DOUG: You had a coffee and three champagnes at a party where sixty people watched you fall into a caterer. I told you how it would look. Now it looks.
JAKE: Are you threatening me?
DOUG: I'm the only one in this city who isn't. You're famous, Jake. That's why you're still breathing.
JAKE: Somebody sent an avocado to my room. Under a silver lid. She said silver lid, Doug. She's in a hotel.
DOUG: There are two hundred hotels in this city, Jake. I'll have units call every front desk. Keep the radio on.
`);

scene('M09.park', { title: "With a time on it", clock: "20:05", light: "night", where: "halcyon", kind: "chase", note: 'the Mayor cut: taken at the wheel' }, `
PARK: Don't take anything, not even an aspirin. There's a clinic on Post Street and I've called ahead. I want your blood drawn and logged within the hour, with a time on it.
PARK: And the clip you uploaded is gone from the evidence portal. Someone with a login pulled it.
JAKE: He wiped my phone too.
PARK: Then we have my notes and your memory. Don't run, don't delete anything, and don't talk to his people.
`);

scene('M09.post', { title: "Where the exits are", clock: "20:10", light: "night", where: "post-clinic", kind: "ride" }, `
MANDI/deadpan: Two minutes. I'm counting.
JAKE: Count slow. Everybody in there has seen the news.
MANDI/deadpan: Then smile. Wanted men never smile.
> The clinic. A nurse looks at Jake, at the television, back at Jake. She draws his blood anyway and writes the time on the label in big careful numbers: 20:14.
JAKE: She wrote the time on the label. Eight-fourteen. Big careful numbers.
`);

scene('M09.atm', { title: "The ATM Rip", clock: '20:25', light: 'night', where: "larkin_eddy", kind: "chase" }, `
DOUG: Hotel Guy. Bayline Credit Union, Larkin and Geary. Somebody saw a pregnant woman in a black SUV. Two minutes.
KESSLER: Three. Two.
DUKE: It's snowing, champ! It's snowing money!
JAKE: She's not in it. She's never where he says.
MANDI: There's a black one. Take it.
DISPATCH: All units, robbery in progress, Larkin and Geary. Witnesses report the man known as Hotel Guy at the scene.
JAKE/shout: I'm AT the scene because he SENT me to the scene!
> HEAT climbs. In the mirror: the gloss-black coupe, grille lights going, coming for Jake.
DOUG: Hotel Guy. I have to be seen chasing you. Make it look good.
JAKE: You're chasing ME?
DOUG: I'm chasing a wanted man in a white sedan. Keep the black one in front of you, and I'll keep you in front of me.
MANDI: Three cars. He's the only one not trying to catch anybody.
ROCKY: Three cars, Jaaake! It's a parade!
JAKE: Chat, I'm being chased by a cop while I chase a robbery I'm being blamed for. Normal Sunday.
DOUG: Four-David. Lost visual.
ANCHOR: Breaking now: the man known online as Hotel Guy seen at an ATM robbery in the Tenderloin.
MANDI/deadpan: You're trending.
JAKE: I'm always trending. I'm trending down.
`);

scene('M09.rule4', { title: "Rule four", clock: '20:38', light: 'night', where: "post-clinic", kind: "call" }, `
WHITEOUT: Rule four. Buy her some avocados. You know where. Twenty minutes.
`);

scene('M09.tomarket', { title: "Closest", clock: '20:42', light: 'night', where: "lucy-sedan", kind: "ride" }, `
JAKE: You drive like you're angry at the road.
MANDI/deadpan: I'm angry at everything. The road's just closest.
JAKE: Where are we going?
MANDI: Reyes Market. Somebody there still owes me a hug.
`);

scene('M09.market', { title: "Family emergency", clock: "20:45", light: "night", where: "reyes-market", kind: "street" }, `
> The grille is down. A hand-written sign, CLOSED · FAMILY EMERGENCY, already curling.
JAKE: He never came home from the hospital. Rosa says two men in a gray van took him, and he walked to it on his own feet.
> Jenna crouches, takes a key ring out of the coat, and opens the padlock.
JAKE: Why do you have a key?
MANDI: Because I'm the family emergency.
ROSA/warm: Jenna? Oh, Jenna. You came.
MANDI: Hi, Rosa.
ROSA/tease: You look like your mother. You dress like your grandfather's bad side.
JAKE: Your grandfather.
MANDI: Victor Reyes. He taught me to pick an avocado by the weight and a man by his hands.
MANDI: Yours were shaking in that photo, Hotel. Carrying his cameras out to a cop car.
JAKE: You thought I was one of them.
MANDI/deadpan: I thought you were dirty or stupid. Three days in a car with you, I've narrowed it down.
ROSA: That one. That's the van. The blue sticker.
> A grey van idles at the corner of Ellis, a blue port permit on its windshield. Behind it, the Kastell. Two taps. They pull away slow, daring them.
MANDI: Keys, Hotel.
`);

scene('M09.jump', { title: "The Hyde Street Jump", clock: '20:55', light: 'night', where: "hyde-filbert", kind: "ride", note: "the Act II set piece: Jake drives Lucy's car, Jenna works the window; the van leads, two Goon cars behind" }, `
> In motion. The grey van, and the Kastell behind it: Rocky driving, Duke in the window. Jake drives; Jenna works the window.
JAKE/urgent: They're splitting! The van's going up the hill, the car's coming round behind us!
MANDI: The van has the book. The van knows where my grandfather is. Stay on the van.
DUKE/shout: Champ! Twice in one week! Nice driving Thursday!
JAKE: How does he know I was driving on Thursday?
MANDI/deadpan: Ask him after. Left.
JAKE/scared: That's Hyde Street. Hyde Street is basically a wall.
MANDI: Then climb it.
JAKE/scared: There's a cable car!
MANDI: Then go over it.
JAKE/shout: Nobody goes over a cable car!
MANDI: Hotel. Thirteen years. Show me.
> Boost. The crest at Filbert. Air. Two rounds into the Kastell's front tire in mid-air. The run-flat lets go. It lands nose-first and cartwheels into the parked cars at the bottom. Parts everywhere. No fire.
JAKE/shout: Clip that! Somebody clip that!
MANDI/deadpan: Your chat isn't here, Hotel.
JAKE: My chat is always here.
> Rocky climbs out of the wreck's driver's window, unhurt, rolling her shoulders. A BLUE Oaktown coupe slides up to the kerb: Jay at the wheel. He doesn't look at the wreck.
JAY/deadpan: In.
ROCKY/warm: You were following us, Jay.
JAY: I drive the car behind the car.
> Duke squeezes in. Two taps from the back seat, Rocky's, not Jay's. Gone. 
MANDI: That's one.
JAKE: That was the black car. That was THE black car.
MANDI/deadpan: Now it's a black couch.
> Down Hyde to the water, after the van. The port gate at Pier 45 rolls open for the blue permit and closes on the MEGA 7's bumper.
MANDI: Piers. A hundred buildings with no windows.
JAKE: We'll find him.
MANDI/hushed: Don't say "we" like a man who's going home tonight.
> The car's screen flickers. A banner they've never seen slides up: PARTNER ACCESS · OFFICE OF THE CHIEF · LIVE.
`);

scene('M09.navarro', { title: "Navarro", clock: '21:00', light: 'night', where: "port-gate", kind: "call" }, `
MANDI/hushed: Navarro.
LUCY/hushed: Babe. I can't talk.
MANDI: Your car has a friend. Every time I park, men in masks show up like it's brunch. Three days.
LUCY: Two things. One: get out of the car. Two: don't touch the module.
THE VOICE: Ms. Navarro. Take your call. We'll wait.
> Jake goes very still. He knows that voice from somewhere.
LUCY/warm: I'll call you back. Trust me.
MANDI/deadpan: That's what people say right before you're in trouble.
`);

scene('M09.fuse', { title: "The fuse", clock: '21:02', light: 'night', where: "port-gate", kind: "street" }, `
> She reaches under the dash and rips out the fleet fuse. The screen dies.
JAKE: Who was that? In the room with her.
MANDI: Her client.
JAKE: He sounded like a weighted blanket.
`);

scene('M09.puzzle', { title: "Rule five", clock: "21:05", light: "night", where: "port-gate", kind: "call" }, `
WHITEOUT: Rule five. No rule.
ROCKY: She's never done that before.
WHITEOUT: Dana's going to tell you where she is. Listen carefully. Dana. One.
~ 2.0
> Dana doesn't speak. She looks slightly past the lens, toward the door. Listening. Under the call, faint: a hum, climbing.
ROCKY/warm: Today, Dana.
DANA: Fourteen weeks, Jake. Thirteen more years. I'm counting.
> The chime. Clean, in the gap she left. Stitch's head turns to the door, a second too late.
WHITEOUT: Bye, Hotel.
> PLAYER-ONLY CUTAWAY, inside the room. The call is over. Dana sips her tea.
STITCH/hushed: You waited for the elevator.
DANA: I was counting.
STITCH: Next time, I hold the phone.
> Back in the MEGA 7. Jake replays the recording.
MANDI: Then it's numbers. Fourteen. Thirteen.
DOUG: Hotel Guy, I heard her. Fourteen, thirteen. Pier Fourteen. Price leases cold storage on Fourteen. That's a Price building.
MANDI: Count it, Hotel. Embarcadero, a timer. Polk, a coat. Lombard, not one cop. Every time she talks, he talks over her. And every time he talks, we find an avocado.
~ 1.0
// BRANCH A ('chimeFound'): the player tapped the chime.
JAKE: That chime. Why do I know that chime?
JAKE/hushed: The Clift. That's the Clift's elevator.
MANDI: Your hotel.
JAKE: Ocampo. It's Fourteen-twelve. Anybody staying next door to me?
> BRANCH A cut-in: the register screen. 1413 · MEGA CORP BLOCK · VIP · PRIVACY REQUESTED. Ocampo's eyes go to it, then away. A thumb touches the envelope in his waistcoat.
OCAMPO: That's a company block. Your company's, I think. The guest asked for privacy, and I'm not to say. I'm sorry.
JAKE: Ocampo, who's in fourteen-thir...
> BRANCH A: call waiting. DANA. He switches before he can think.
WHITEOUT: Rule five, part two. Fourteenth and Mission, under the freeway. There's a screen. She'll be on it, live.
WHITEOUT: Twelve minutes. If the screen's empty when we look, we pack.
ROCKY/warm: She's very slow to pack, Jaaake. Don't make her.
> BRANCH A: gone. A tomato timer on his screen: 12:00.
JAKE: If I walk into the Clift and I'm wrong, they move her. If I'm right, they move her.
MANDI: So you don't walk in. You go see the screen. And you find out tonight.
// BRANCH B (missed the chime): the existing route.
JAKE: Fourteenth Street. Thirteenth. The Mission. Fourteenth and Mission, under the freeway.
MANDI: That's yours, not his. Drive.
// BOTH BRANCHES.
JAKE: Copy, Doug. Pier Fourteen.
MANDI: You just lied to a cop.
JAKE: First time.
MANDI: Cute.
`);

scene('M09.tomission', { title: "Handwriting", clock: "21:12", light: "night", where: "civiccenter", kind: "ride" }, `
JAKE: What's in that van, Jenna? Really.
MANDI/hushed: My grandfather's handwriting. Enough of it to bury a chief.
JAKE: Then we get it back.
MANDI/deadpan: There's that "we" again.
JAKE: A company block. My company's block. Who books rooms in my company's block?
MANDI: Somebody with a company card. Drive.
`);

scene('M09.laundromat', { title: "Rule six", clock: "21:25", light: "night", where: "valencia_15", kind: "fight" }, `
> Nobody in it. On a folding table, a tablet propped against a jug of detergent, ringing. Dana's photo.
JAKE: Every dryer's on. Who runs every dryer?
MANDI: Somebody who wants it loud.
> He answers. Whiteout on the tablet. (Branch A: this tablet is the promised screen. Dana's tile is there, live, silent, until her one line.)
WHITEOUT: Fourteenth Street. You're so literal, Hotel.
WHITEOUT: Eleven minutes. Good. She's on the screen. Look at her.
WHITEOUT: Rule six. Don't turn around.
> He turns around. Duke fills the back door. Kessler at the front. Through the window, the blue Oaktown coupe idles at the kerb, Jay at the wheel, not getting out.
KESSLER: Three. Two.
DUKE: Champ! Laundry day!
MANDI: Hotel. Left one's yours. Lose slowly.
DUKE: You hit like a podcast, champ!
JAKE: My ribs have opinions.
MANDI: Count faster.
> Jake is down. Duke stands over him, grinning, winding up. Then the dryer nearest the door stops. In its round glass, a woman's face, looking in. Duke turns, opens his big hands to argue.
DUKE: Hey. Hey, we had this...
> Two moves. The biggest man in the Goon Squad is on the laundromat floor, looking at the ceiling fan.
DUKE: Ohh! She's good!
ROCKY: Say champ again.
DUKE: No, ma'am.
ROCKY/warm: Hi, Jenna. Nice shoes.
MANDI: Roxanne.
ROCKY: Not today. Today I'm working.
> She crouches by Jake and sets an avocado on his chest, gently, like a get-well card.
WHITEOUT: Dana. One.
DANA/angry: Go to bed, Jake. You look terrible.
ROCKY: Bye, Hotel.
> She walks out. Duke limps after her to the blue coupe, keeping his distance. The dryers keep turning.
DOUG: Hotel Guy. Pier Fourteen's clear. Where are you?
JAKE: Laundry.
`);

scene('M10.scheme', { title: "The men behind the badge", clock: "22:01", light: "night", where: "vanness", kind: "chase", note: 'the Mayor cut: the scheme, explained at sixty miles an hour; "Keep going." means both things now' }, `
ROSA: Six hundred a month. Cash, in an envelope. He counts it in front of you, so you can watch him count it.
MANDI: Six hundred. My abuelo paid nine. He was late once. Once.
ROSA/hushed: That was the month they broke his window.
PARK: Halyard Safety Group. One of Price's companies. Twelve stores on these four blocks, and every one of them pays.
JAKE: So the robberies make people scared. Scared people want the contract. The contract makes Price a man the city listens to.
PARK: Keep going.
JAKE: And whoever stops paying gets a visit. From a man who's always in the neighborhood.
JAKE: The arrangement.
PARK/deadpan: His word. I have shorter ones.
PARK: And whoever wiped my evidence portal did it with a login from the fifth floor. Upstairs. I can read the log. I can't read the name.
PARK: I called Dana. Twice. Her phone picked up, and nobody spoke.
JAKE: Her sister's has bad reception.
PARK: Okay.
JAKE/hushed: Don't "okay" me.
// Jake has broken rule one by being in this car. He knows it. The next call will know it too.
`);

scene('M10.ruiz', { title: "Sir", clock: "22:14", light: "night", where: "reyes-market", kind: "street" }, `
RUIZ: Mercer's coming apart. He isn't sleeping. Doug keeps saying it's managed, and every time he manages it, somebody else gets hurt.
JAKE: You knew.
RUIZ: I knew there were envelopes. I didn't know there'd be a shooting.
JAKE: You have to live with yourself longer than you'll wear that uniform.
RUIZ: Yes, sir.
> Ruiz walks away. The player learns later where he went: to tell Doug that Mercer has been making calls.
`);

scene('M10.mercer', { title: "Come alone", clock: "22:24", light: "night-fog", where: "reyes-market", kind: "call" }, `
MERCER: Is this the hotel guy? Don't say my name. I want out. I have the package from the store, the old man's book.
MERCER: I'll give you the grocer and I'll give you Doug. I'll give you the man Doug calls sir. But I want the lady inspector, and I want it in writing.
MERCER: And your wife. I know where they put her. I didn't sign up for wives, man. I've got kids.
MERCER/scared: The lot under the bridge, south tower. I'm here now. Ten minutes, then I leave. Come alone.
> Jake looks through the door: Jenna on the phone to Lucy, her coat over the crate, the keys in its pocket. He reaches for them.
JAKE: Park. It's Mercer. He wants a deal. Under the bridge. Ten minutes, then he's gone.
PARK: I'm forty minutes away. Wait for me. Do not go there without me, Jake.
JAKE: He said alone.
PARK: They always say alone. Wait.
JAKE: He said ten minutes.
PARK: Then he leaves, and I find him tomorrow. Wait for me.
// The Mayor cut: he is already driving when he calls her.
JAKE/hushed: Okay.
// "Okay" is what Jake says before he disagrees. He doesn't tell Park the part about Dana.
`);

scene('M10.navarro', { title: "A quarter", clock: "22:26", light: "night-fog", where: "reyes-market", kind: "call", room: "flower-shop" }, `
MANDI: Two things, Navarro? I've got one. Who is he?
LUCY: The Chief of Police, babe. He's my client's client. I signed a pilot with the Chief of Police.
LUCY: That's not a crime, it's a press release.
MANDI/angry: He's been reading my car.
LUCY: I know, babe. I've seen every one of them.
MANDI/hushed: You'd sell me for a quarter.
~ 1.2
LUCY/hushed: If you think that, don't call me.
> Jenna hangs up and turns. The crate. The coat. No keys. Down the alley, her tail-lights turning onto Ellis.
`);

scene('M10.alone', { title: "Save the game", clock: '22:32', light: "night-fog", where: "lucy-sedan", kind: "ride" }, `
JAKE/hushed: Come alone, he says. Under the bridge, he says.
DOUG: Hotel Guy. Check in. Where are you?
> Jake turns the radio face down on the seat. He doesn't turn it off. Not yet.
JAKE/hushed: He knows where she is. He said "put her". Like a thing. Like a coat.
JAKE/hushed: Every game, this is the mission where the guy doesn't come back.
JAKE/hushed: Okay. Save the game, Jake. Save the game.
`);

scene('M10.bridge', { title: "Under the bridge", clock: "22:36", light: "fog-sodium", where: "bridge-lot", kind: "street" }, `
> Jake parks the MEGA 7 at the edge of the lot. As he gets out, it chirps.
SEDAN: Sentry mode on.
> Mercer pacing with a package in brown paper and tape. Unshaven, collar soaked.
MERCER: It was supposed to be a conversation. Scare him, get the book. He grabbed my arm. I have two kids, man.
JAKE: Where's Victor?
MERCER: Cold storage. Price's place on the...
JAKE/urgent: Where's my wife, Ray?
MERCER: Close. She's close, man. They're driving you in circles. She's right next to your...
> Headlights swing across the lot.
MERCER: Get down. Get down!
> Jake drops behind the seawall and starts his phone's recorder. Doug gets out of the car. Ruiz is driving.
DOUG: Ray. Ray. Look at me. Who did you call?
MERCER: Nobody.
DOUG: You called the hotel guy. Mateo tells me you've been making calls, and there's a company car over there with its lights off and its little eyes on. What's in your hand?
MERCER: Insurance.
DOUG: Against me? I've been cleaning up your mess all week.
MERCER: You said nobody gets hurt!
DOUG: And you shot a grocer. So here we are. You want something, Ray. Say it. Make an arrangement with me.
MERCER: I want out. I want...
> The foghorn. Doug fires once under it. Mercer falls.
~ 1.2
> Doug takes the package. He draws a second pistol from Mercer's ankle, presses it into Mercer's hand, and fires it once out to sea.
DOUG: He drew. Mateo. You saw him draw.
> Ruiz cannot speak.
DOUG: Say it back to me.
RUIZ: He drew.
DOUG: Good man. Now go find our friend. He's behind something.
> The flashlight sweeps the seawall. The beam finds Jake's face. They look at each other.
~ 1.2
RUIZ: Nothing here.
> Doug walks to the white MEGA 7. A small red light blinks on its pillar. He leans down to it, nose to the glass.
DOUG: What are you looking at?
> His phone. He straightens before he answers it.
DOUG/hushed: It's done, sir. The package, yes. A company car. Mega Corp. Cameras. Yes, sir. I'll have it brought in.
> Jake can't reach the MEGA 7. Mercer's car sits twenty feet away, door open, keys in. In the back seat, a child's car seat and a small plush dinosaur.
`);

scene('M10.fog', { title: "A dead man's car", clock: "23:05", light: "fog-sodium", where: "bridge-lot", kind: "chase" }, `
JAKE/hushed: Okay. Okay. Chat. I'm in a dead man's car.
JAKE/scared: There's a dinosaur. There's a dinosaur in the back.
KESSLER: Three. Two.
WHITEOUT: Go on one, like a grown-up. We have him.
> The grey van drops back into the fog. The blue coupe does not.
JAKE/scared: Chat. The blue car. The blue car's back.
ROCKY: Hi again, Hotel.
> The Presidio gate. Jay wants to go through. The coupe stops dead on the line anyway.
WHITEOUT: No-entry sign. We'll see him tomorrow.
> Alone in the fog. The radio on the passenger seat comes alive.
DOUG/warm: Hotel Guy. There's been a shooting at the bridge. Are you hurt? Talk to me.
~ 1.2
> Jake stares at the radio. He watched this man do it forty minutes ago.
DOUG: Units have the blue coupe on Doyle Drive, headed for Hunters Point. That's where she is. Go. Now.
JAKE/hushed: No.
DOUG: Hotel Guy.
DOUG: Hotel Guy, where are you going?
JAKE: To bed, Doug.
> He switches the radio off. The first time he has ever hung up on him. He drops it in the footwell and turns east, toward downtown.
`);

scene('N5.ritual', { title: "Night Five", clock: '03:00', light: "2am", where: "night-bus", kind: "ritual" }, `
> He dumped Mercer's car in a parking garage on Van Ness. The night bus: cleaners, line cooks, a woman asleep against the window with her shoes in her lap. On his phone: OFFICER KILLED, PERSON OF INTEREST SOUGHT. The photo is Jake's.
ANCHOR: Police are asking the public's help in locating this man, known online as Hotel Guy, in connection with tonight's shooting of an officer.
> The lobby. Ocampo looks at the television, then at Jake. He doesn't ask how long. He turns the television off.
OCAMPO/hushed: I didn't see you.
> Room 1412. He chains the door. He copies the bridge recording from his phone to the USB drive in the back of the PlayStation.
JAKE: Nobody searches a PlayStation.
> He sits on the floor with his back against the bed, facing the door, holding his ribs. The wall at his left shoulder is the wall to 1413.
`);

scene('N5.mandi', { title: "You took my car", clock: "05:22", light: "dawn", where: "halcyon", kind: "call" }, `
MANDI/angry: You took my car.
JAKE: I took your car.
MANDI: Where's my car?
JAKE: Doug took your car.
MANDI: So you lost my car, to a man who shoots people under bridges, while I was on the phone telling my best friend she'd sell me for a quarter.
JAKE: Yes.
JAKE: Mercer knew where she is. He said she's close. He said "right next to your..." and then the foghorn.
MANDI/hushed: Are you hurt?
JAKE: No.
MANDI/deadpan: Good. Then I get to hurt you. Tomorrow. Sleep.
`);

scene('N5.lucy', { title: "Upstairs", clock: "05:31", light: "dawn", where: "halcyon", kind: "cut", room: "office", note: "the Act II cliffhanger" }, `
> She hasn't slept. Her laptop: SENTRY UPLOAD COMPLETE · FLEET UNIT 7 · IMPOUND LOT. She looks at the first frame and doesn't press play. Her phone lights: CHIEF CHE.
CHE/hushed: Ms. Navarro. I apologise for the hour. Your company car saw something tonight.
LUCY: I'm aware, Chief.
CHE: I'd like it preserved. The original and any copies. Bring it to me yourself. I'd rather it didn't travel.
LUCY/hushed: Of course, Chief. Where?
CHE/hushed: Upstairs. I'll leave the light on.
> She looks at the photo of two girls laughing under the El tracks. She opens a blank document and starts typing. She stands and puts on the jacket.
`);

scene('N5.chime', { title: "Fourteen-thirteen", clock: "05:40", light: "dawn", where: "room-1412", kind: "call" }, `
> The phone: DANA, FaceTime. Whiteout, close to the lens.
WHITEOUT: Rule ten. Tomorrow.
JAKE: What happened to seven, eight and nine?
WHITEOUT: You broke them. Seven was don't meet the inspector. Eight was don't go to the bridge.
WHITEOUT: Nine was always answer the detective.
WHITEOUT: Dana. One.
> Dana in frame: upright, tired, one hand on her stomach. She looks at him for a long time: at the towel round his ribs.
DANA/hushed: Are you hurt?
JAKE: No.
> Under the call, faint: the elevator chime. And then, a breath later, through the wall at his shoulder: the same chime. Three soft notes. The last one a hair flat.
~ 1.2
> Jake turns his head toward the wall. Slowly. The phone in his hand still shows Dana.
WHITEOUT: Get some sleep, Hotel.
> The call ends. The minibar hums. From the other side of the wall, very faint: a cup set down on a saucer.
> He puts his palm flat on the wall.
JAKE/hushed: ...Fourteen-thirteen.
> Black. END OF ACT II.
`);

scene('M06.barks', { title: "Barks", clock: '21:30', light: 'night', where: "halcyon", kind: "chase" }, `
DISPATCH: Four-David, what's your twenty?
DISPATCH: Four-David, you're breaking up. Confirm visual.
DISPATCH: All units, be advised, Hotel Guy is believed to be in a white sedan.
DISPATCH: All units, Hotel Guy sighted. Approach with caution.
DISPATCH: All units, last sighting is stale. Resume patrol.
JAY: That's close, Doug.
JAY: Box me and I park this on your hood.
DOUG: Easy. Easy. Be seen.
DOUG: Four-David. Still on him.
RUIZ: Four-David, I've lost you. Where'd you go?
MANDI: Glass. Not people. Never people.
MANDI: Black car. Ugly driver. Mine.
MANDI: Lights behind us. Don't look at them. Look at the road.
JAKE: I'm not a cop, I'm a witness! I'm a WANTED witness!
JAKE: Okay okay okay okay.
DUKE: That's Goonstown, baby!
DUKE: I felt that one in my seeds!
WHITEOUT: Time. ... Dana's disappointed.
ROCKY/warm: Too slow, Jaaake.
`);

scene('M05.slipper', { title: "The slipper", clock: "20:20", light: "dusk", where: "hospital", kind: "chase", note: 'the Mayor cut: Jake hunts the grey van for the dumbest reason in the game' }, `
> The gray van pulls out of the hydrant in front of them. From its mirror, swinging: one white hotel slipper.
JAKE: That's my slipper.
MANDI: Hotel. No.
JAKE/urgent: He hung my slipper on his MIRROR.
MANDI/deadpan: You want to chase armed men for a slipper.
JAKE: The hotel charges you for the slippers.
~ 0.5
MANDI/warm: Okay. That I respect. Go.
DUKE/shout: He's coming for it! Jay! The champ wants his shoe back!
JAY/deadpan: Give him the shoe, Duke.
DUKE/shout: No! I'm gonna get it SIGNED!
`);

scene('M05.turn', { title: "I was winning", clock: "20:22", light: "dusk", where: "vanness", kind: "chase", note: 'the Mayor cut: the flip' }, `
JAKE/scared: Why are they coming this way? I was WINNING!
MANDI: You were. Now there's two. Don't look at them. Look at the road.
`);

scene('M05.shoe', { title: "Not the jacket", clock: "20:25", light: "dusk", where: "civic", kind: "chase" }, `
JAKE/shout: I can't find my SHOE, Doug!
`);

scene('M05.pink', { title: "Point of order", clock: "20:44", light: "night", where: "city-hall", kind: "cut", room: "office-backstage", note: 'the Mayor cut: his first public appearance: he takes over City Hall\'s own broadcast' }, `
> Every light in the rotunda goes out. The screen behind the dais goes hot pink. Knit mask, black visor, diamonds.
MAYOR/shout: Madam Chair! Point of order! Why is nobody asking the PEOPLE?
MAYOR/warm: Forty million dollars, and not one parade. I run a town on noodles and bad decisions, and our trash gets picked up.
MAYOR/tease: And look who's in the back row in one shoe. That's our guest. Everybody say hi to our guest.
CHAIR: Who is that? Can somebody turn that off? Who has the remote?
MAYOR/warm: Chat decides, Madam Chair. The Mayor builds.
`);

scene('M05.kids', { title: "Kids", clock: "20:46", light: "night", where: "city-hall", kind: "cut", room: "rotunda" }, `
> The lights come back. Two hundred people are looking at Jake's foot.
JAKE/hushed: That's the man from the dock. Doug. He's on the city's TELEVISION.
DOUG/warm: Kids, Jake. Somebody's kid with a laptop.
`);

scene('M06.pothole', { title: "That pothole had a horn", clock: "21:21", light: "night", where: "halcyon", kind: "call", note: 'the Mayor cut: the same call, with a van in the back window' }, `
DANA: What was that noise?
JAKE/urgent: Pothole!
DANA: That pothole had a horn.
MANDI/deadpan: It's a big pothole.
`);

scene('M06.back', { title: "Back through", clock: "21:34", light: "night", where: "polk-block", kind: "chase", note: 'the Mayor cut: R2 flips' }, `
JAY/deadpan: Reload, Duke. We forgot a window.
`);

scene('M06.dog', { title: "Walking the dog", clock: "22:31", light: "night", where: "mission_14", kind: "chase", note: 'the Mayor cut: the flip: he was never following them' }, `
JAKE/scared: He turned around! They ALL turned around!
MANDI/deadpan: We weren't following him, Hotel. He was walking the dog.
JAKE/urgent: Who's the dog?
MANDI: Drive, dog.
JAKE/shout: Every street's closed! There's pink paper on all the signs!
MANDI: Read me one!
JAKE/shout: "Closed by order of the Mayor of Goonstown"! It's STAMPED!
GARY/scared: Sir! Sir! That cone is city property!
JAKE/shout: Sorry! Sorry about the cone!
MANDI: One street left open. And we're on it.
// P1: Gary shuts every street till there's only one way left for that man to drive.
`);

scene('M06.zoom', { title: "Goon Zoom: new hires", clock: "23:20", light: "night", where: "goon-yard", kind: "vcall", note: 'the Mayor cut: the third Goon Zoom' }, `
> GOON ZOOM. The Mayor in pink neon. Three women in one dark car, three tiles. Duke with no mask and a hotel slipper. Doug on his dash.
MAYOR/warm: Ladies! New hires! Name, fun fact, favorite felony.
ROCKY/warm: Rocky. Assault. I also bake.
WHITEOUT: Whiteout. This button says "Reactions."
STITCH: Stitch. I keep the minutes. All of them. Since the first one.
// P6: the ledger.
DUKE/sad: What about me, boss? I still got the slipper.
MAYOR/tease: Duke, you lost your mask to a fur coat on your own lawn. You're on snacks.
DOUG/hushed: He's got a wife. There's a kid coming. This was never supposed to...
MAYOR/deadpan: You're on mute, Detective.
> He isn't. Everybody heard.
~ 0.8
MAYOR/warm: A KID. Oh, that's good television. Poll's closed, babies. Bury him.
`);

scene('M07.bosses', { title: "Different boss", clock: "20:08", light: "dusk", where: "emb_bryant", kind: "chase", note: 'the Mayor cut: two crews, two sets of orders, one Jake' }, `
MANDI: Two behind us. Kessler's van, and Jay in something blue.
JAKE/shout: They TOLD me to come! Why are they trying to stop me coming?
MANDI: Different boss. The women want you there. The men want you in the water.
JAKE/urgent: Do they not TALK to each other?
MANDI/deadpan: I'm sure they have a meeting about it.
`);

scene('M07.late', { title: "We're early", clock: "20:13", light: "dusk", where: "ferry", kind: "call" }, `
JAKE/shout: We made it! We're EARLY! We're two minutes early!
`);

scene('M07.cops', { title: "It was a gift", clock: "20:24", light: "night", where: "ferry", kind: "chase", note: 'the Mayor cut: he saves the market and the police chase him for it' }, `
> Across the plaza the phones are up, and behind the phones, light bars. All of them turn on.
JAKE/shout: Why are they chasing US? We STOPPED the car!
MANDI/deadpan: You were standing in the wreck holding fruit.
JAKE/shout: It was a GIFT!
`);

scene('M07.crooked', { title: "Eight turns", clock: "21:06", light: "night", where: "lombard", kind: "chase", note: 'the Mayor cut: the ambush on the crooked block' }, `
MAYOR/shout: Welcome to Lombard! Eight turns! No brakes! And every parked car on this street is MINE!
JAKE/shout: The parking is MOVING! Jenna, the PARKING is moving!
MANDI: Down! Through the flowers!
JAKE/shout: It's a one-way GARDEN!
MAYOR/warm: He signaled! On LOMBARD! Did everybody see that?
`);

scene('M07.pulse', { title: "One-eighteen over seventy-six", clock: "21:08", light: "night", where: "lombard", kind: "chase", note: 'the Mayor cut: rule three arrives mid-chase' }, `
JAKE/shout: I can't talk! I'm going down a HILL!
STITCH: I can hear that. Your pulse must be disgusting.
`);

scene('M08.tray', { title: "The other one", clock: "22:20", light: "night", where: "glass-house", kind: "cut", room: "glass-house", note: 'the Mayor cut: Stitch dosed two glasses, in case he spilled one' }, `
> The waiter's tray still has a glass on it. Price takes it, because it is his house and his tray.
PRICE/warm: To safety. Which, between friends, is a very...
> He drinks. He looks surprised by his own mouth.
PRICE/hushed: ...profitable thing to break.
DOUG/hushed: Nolan. Which glass was that?
PRICE/warm: The other one!
`);

scene('M08.honest', { title: "He finished a sentence", clock: "23:16", light: "night", where: "ditch", kind: "chase", note: 'the Mayor cut: the dose meant for Jake is driving a silver saloon' }, `
> Behind Mercer's sedan, a second car: long, silver, both indicators on. Price hangs out of his own window with his tie round his head, the happiest he has ever been.
MANDI: Second car. Big silver thing. It's signaling both ways.
PRICE/shout: Jake! JAKE! It's Nolan! I feel WONDERFUL!
JAKE/hushed: Why is Nolan Price chasing us?
MANDI/deadpan: He's not chasing. He's steering. Barely.
PRICE/shout: I pay for ALL of it! The robberies! The windows! It's a SUBSCRIPTION!
JAKE/urgent: He finished a sentence. Jenna. He finished a SENTENCE. Are you recording this?
MANDI: I'm DRIVING this!
MERCER/shout: Nolan! Roll up the window! Nolan, shut UP!
PRICE/warm: Ray! Is this your lane? It's a LOVELY lane!
> The silver saloon drifts, smiling, into Mercer's door.
JAKE/hushed: He got my other drink.
`);

scene('M09.three', { title: "One's parked", clock: "20:02", light: "night", where: "halcyon", kind: "chase", note: 'the Mayor cut: he leaves his own hotel with the police department behind him' }, `
JAKE/shout: There are four police cars outside my HOTEL!
MANDI/deadpan: Three. One's parked.
`);

scene('M09.dontrun', { title: "Don't run", clock: "20:06", light: "night", where: "post-clinic", kind: "chase" }, `
JAKE: She said don't run.
MANDI/deadpan: She's not in the car.
`);

scene('M09.escort', { title: "A trap with an escort", clock: "21:14", light: "night", where: "octavia", kind: "chase", note: 'the Mayor cut: the police chase Jake; the Goon Squad clears the road, because the Mayor wants him on time' }, `
DISPATCH: All units, Hotel Guy is southbound on Van Ness. Would somebody please stop him.
JAKE/shout: That's Jay! That's Jay's car! Why is Jay hitting the POLICE?
MANDI: He's clearing the road. Somebody wants you there on time.
JAKE: That's actually really considerate.
MANDI/deadpan: It's a trap, Hotel.
JAKE/shout: I KNOW it's a trap! It's a trap with an ESCORT!
GARY/scared: This street is closed! Sir! It's been closed since Wednesday!
MAYOR/shout: Wave to the people, baby! Both hands! No! One hand! Keep ONE on the wheel!
`);

scene('M09.signed', { title: "Make it out to Duke", clock: "21:30", light: "night", where: "valencia_15", kind: "street", note: 'the Mayor cut: the slipper from M05' }, `
> Duke comes back in. He has the slipper.
DUKE/hushed: Champ. Real quick. Before she sees. Could you sign the slipper?
~ 0.8
JAKE/hushed: ...Do you have a pen?
`);

scene('M10.zoom', { title: "Goon Zoom: there's only one sixty-one", clock: "21:40", light: "night", where: "goon-yard", kind: "vcall", note: 'the Mayor cut: replaces the noodle counter and the yard' }, `
> GOON ZOOM. For once the Mayor is very quiet. Doug on his dash. Duke with ice on his face. Gary with a clipboard. Kessler in the dark. The ceiling fan.
MAYOR/hushed: Read me the numbers, Gary.
GARY/hesitant: Hotel Guy, sixty-one. The Mayor, also... also sixty-one.
~ 1.0
MAYOR/hushed: There's only one sixty-one, Gary.
DUKE/warm: I voted for both of you, boss.
MAYOR: He robbed a bank machine. He drove at a market. He is holding FRUIT. And they love him MORE. What is that?
GARY/scared: Is it... brand loyalty?
MAYOR/shout: It's a PROBLEM, Gary!
DOUG: The ATM wasn't us. Nobody ordered an ATM.
MAYOR/tease: Somebody ordered it, Detective. Somebody has taste.
// House Cleaning: the Mayor orders the women's jobs behind everybody's back.
THE VOICE: Let the law have him. Quietly.
MAYOR/warm: Quietly! Listen to the ceiling fan! No. New poll, babies. Kill him. Sweepers, tow trucks, the bridge. The whole city, Gary.
// P7: the city itself hunts him in M12.
GARY/scared: I'd need a form for that.
KESSLER: Three. Two.
MAYOR/tease: And somebody pay that man till he gets to one.
`);

scene('M10.lilies', { title: "Some of them", clock: "22:00", light: "night", where: "reyes-market", kind: "chase", note: 'the Mayor cut: the quiet meeting at the flower shop lasts four seconds' }, `
> The quiet meeting in the back of Rosa's shop lasted four seconds. Now it is in the MEGA 7: Jake at the wheel, his ribs strapped, Inspector Park beside him with a folder on her knees, Jenna and Rosa in the back under forty lilies.
JAKE/shout: Those are YOUR police cars!
PARK/deadpan: Some of them.
ROSA/angry: You are crushing the LILIES!
JAKE/shout: I'm sorry! I'm so sorry about the lilies!
PARK: You wanted to understand it. Talk me through it. And go left.
`);

scene('M10.engine', { title: "Is that an engine", clock: "22:30", light: "night-fog", where: "vanness", kind: "chase", note: 'the Mayor cut: Park hears the chase down the line' }, `
PARK: Jake. Is that an engine?
JAKE/hushed: It's a very quiet engine.
PARK: What is behind you?
JAKE/scared: Nothing! Two of them! Nothing!
`);

scene('M10.gate', { title: "Why did they stop", clock: "22:40", light: "fog-sodium", where: "bridge-lot", kind: "ride" }, `
> At the Presidio gate the headlights behind him stop, all at once, in a line, and go out.
JAKE/hushed: They stopped. Why did they stop?
// They know where he is going. So does Doug.
`);

scene('M10.baby', { title: "Somebody good", clock: "23:08", light: "fog-sodium", where: "bridge-lot", kind: "chase", note: 'the Mayor cut: a loudspeaker in the fog' }, `
MAYOR/hushed: You saw something you weren't supposed to, baby. Oh, I love that for you.
JAKE/scared: Where IS he? He's in the fog! He's IN the FOG!
MAYOR/shout: Somebody hit him! Not you, Kessler! Somebody GOOD!
JAKE/shout: I was ALREADY having a bad night!
`);

scene('M10.wife', { title: "Where is my wife", clock: "23:12", light: "fog-sodium", where: "broadway", kind: "chase", note: 'the Mayor cut: they run, he hunts' }, `
JAKE/shout: No! No, you don't get to leave! Where is my WIFE?
`);

scene('N5.office', { title: "Our desk", clock: "05:33", light: "night", where: "city-hall", kind: "cut", room: "office-exec", note: 'the Mayor cut: who was in the room with the Chief' }, `
> The fifth floor. One lamp. The Chief puts the phone down. Behind him, in his chair, pink-soled sneakers up on the blotter, a carton of noodles: the Mayor of Goonstown.
MAYOR/warm: You leave the light on for everybody, Chief? Or just the ones who don't come back down?
CHE/hushed: Take your shoes off my desk.
MAYOR/tease: OUR desk, baby. How's my parade?
`);

scene('M06.signs', { title: "Talking signs", clock: "22:34", light: "night", where: "ramp101", kind: "chase", note: 'the Mayor cut: later in the same chase' }, `
MAYOR/warm: Left is closed! Right is closed! Straight on for the party, baby!
JAKE/scared: The traffic signs are TALKING to me!
MANDI/deadpan: Don't answer them.
`);

scene('M09.thanks', { title: "Not with us", clock: "21:17", light: "night", where: "octavia", kind: "chase", note: 'the Mayor cut: later in the same chase' }, `
DISPATCH: Correction. The blue car is not with us.
JAKE/shout: Thank you, Jay!
JAY/deadpan: Don't thank me.
`);

scene('M10.stealth', { title: "Stealth", clock: "22:36", light: "night-fog", where: "bridge-lot", kind: "chase", note: 'the Mayor cut: later in the same chase' }, `
JAKE/hushed: Chat, this is the stealth mission. I'm doing stealth.
JAKE/shout: I'm doing STEALTH!
`);

scene('M10.honk', { title: "Honk if you're you", clock: "23:10", light: "fog-sodium", where: "bridge-lot", kind: "chase", note: 'the Mayor cut: later in the same chase' }, `
DUKE/shout: Champ! It's me! I can't see you! Honk if you're you!
JAKE/shout: I am not going to HONK, Duke!
DUKE/shout: Found him!
MAYOR/shout: Who turned off my bridge? I can't see my own finale!
`);
