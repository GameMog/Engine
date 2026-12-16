// Hotel Week, ACT III: Days Six and Seven (Mission 11 to Mission 14, Nights Six and Seven). Notation: dsl.mjs.
// Day Six: rain, fog, isolation, night driving and betrayal.
// Day Seven: hard daylight on the waterfront, a violent dusk, then a calm, clear night.
import { scene } from './dsl.mjs';

// ═══ DAY SIX · MONDAY · THE LAST RIDE ═══

// ── Goonstown Story v2 (C4), the owner's answers of 4 Dec: Act III opens with the rescue from 1413. Jake and Jenna go next
// door; Doug's task force storms in "on a tip", captures the women and unmasks them on camera; Doug's cover holds. Dana:
// "He sent you everywhere else." Ocampo's guilt and the master key. Lines from the retired Act II calls reused word for word.
scene('M11.key', { title: 'Master key', clock: '06:02', light: 'dawn', where: 'halcyon', kind: 'cut', room: 'hotel-lobby' }, `
> Dawn, grey through the revolving door. Jake at the desk in yesterday's hoodie, a hotel towel knotted round his ribs under it. Jenna comes in behind him with two coffees and gives him neither. Ocampo, at the end of his night shift, has his crossword folded and is not doing it.
JAKE/hushed: Fourteen-thirteen.
OCAMPO: You asked me that yesterday.
JAKE: You didn't answer.
OCAMPO/sad: A City Hall card booked that room. Somebody added cash for the quiet. And I took it.
// Who booked 1413: the card came with the Chief's pilot, so Mega Corp stays clean.
> On the marble he lays a key card with a brass stripe: MASTER.
OCAMPO: Room service goes up at a quarter past six. They always open for room service.
MANDI: How do you know?
OCAMPO: They've ordered avocado toast four mornings running.
OCAMPO/warm: Go and get her, Mr. Fourteen-twelve. I'll watch the elevator. It's the one thing I'm good at.
`);

scene('M11.next', { title: 'Next door', clock: '06:15', light: 'dawn', where: 'halcyon', kind: 'cut', room: 'hotel-corridor' }, `
> The fourteenth floor. The room-service cart, a silver lid, and on top of the lid, one perfect avocado. Jake pushes the cart. Jenna stands flat to the wall beside 1413, out of the spyhole.
MANDI/hushed: Knock like a waiter.
JAKE/hushed: How does a waiter knock?
MANDI/hushed: Like he doesn't care what's inside.
> Two knocks. A pause. From inside, two knocks answer: the crew's joke. The chain comes off. Whiteout in the gap, reading the card on the cart.
WHITEOUT/deadpan: "Compliments of the house." We're not the house.
MANDI: You are now.
> Jenna's shoulder takes the door. Dana on the edge of the made bed with a cup of tea, and Rocky coming over the bed at Jenna with a grin.
ROCKY: Jenna! In a hallway! Like old times!
MANDI: Old times you lost.
STITCH: Nobody touches her. She's at one-twenty over eighty, and I'd like to keep her there.
DANA: Jake.
JAKE: Hi. I brought breakfast.
MANDI/shout: Hotel! Take your wife, take my car, and GO!
`);

scene('M11.raid', { title: 'Hero of the hour', clock: '06:26', light: 'dawn', where: 'halcyon', kind: 'cut', room: 'hotel-lobby' }, `
> The women run back through the revolving door, and the lobby is already full: uniforms, long guns, a news camera with its light on. Doug in the middle of it, badge out, unhurried.
DOUG/shout: Police! On the floor! Everybody on the floor!
JAKE: How did you...
DOUG/warm: A tip, Hotel Guy. Anonymous. Somebody in this hotel finally did the right thing.
DOUG: Nia Adeyemi.
> Whiteout blinks into the camera light and reads the station's call sign off it.
WHITEOUT/deadpan: Channel Nine. Of course.
DOUG: Roxanne Kapoor.
ROCKY: See you around, Jenna.
DOUG: Wren Halloran.
> Short grey-blonde hair, reading glasses on a chain. Stitch looks only at Dana, and puts the phone in her hand.
STITCH/hushed: Her phone. I didn't delete it.
DOUG: Three kidnappers, one mother safe. That's the task force. You can write that down.
> Dana walks past Doug with her hand through Jake's arm. At his ear, under the camera's noise:
DANA/hushed: He sent you everywhere else.
JAKE/hushed: I know.
DANA/hushed: Then prove it.
`);

scene('M11.curb', { title: 'He didn\'t wipe mine', clock: '06:40', light: 'dawn', where: 'halcyon', kind: 'street' }, `
> Inside the Geary doors. The news truck's mast going up, Doug in the camera light. Park comes in with an umbrella she doesn't need yet.
PARK: Dana. I'm taking you somewhere with a lock on the door.
DANA: I've had a lock on the door for two days. Try again.
PARK: Somewhere with a lock and good coffee.
DANA: Better.
JAKE: The video's gone, Dana. He wiped my phone. He wiped the police copy.
DANA: He didn't wipe mine.
> She puts her phone in Park's hand, not Jake's.
`);

scene('M11.offer', { title: 'The arrangement', clock: '17:00', light: 'rain-dusk', where: 'room-1412', kind: 'call' }, `
> The back of a Waymo in the rain, doing exactly twenty-five. All day the city has watched Doug carry the morning news, and is still looking for Hotel Guy. Rain on the window, the first June rain in years. Doug calls with an offer. His voice is the same as on Day Two. That is the worst thing about it.
DOUG*: Here's the arrangement. Ray Mercer shot your grocer, acting alone. Last night he drew on me and I put him down.
+ You sign that and you're my hero witness again. The photos go away. The blood test gets lost.
JAKE/urgent: There's a van hitting my taxi. Doug, is that you?
DOUG: That's not me. I don't start till six.
JAKE*: And Victor?
DOUG*: Turns up tomorrow, confused and alive. And you, Hotel Guy, go back to your nice room.
JAKE*: And if I don't sign?
DOUG*: Then you're a man with drugs in his blood who was at two shootings in five days. Six o'clock. Bring a pen.
// This is the temptation of the whole game: the consequence-free week Jake booked, offered back by the man who took it.
~ 1.0
JAKE: Okay. I'll bring a pen.
// "Okay" is what Jake says before he disagrees. He brings a pen, and a watch.
`);

// (C3.2, the owner's dead air: the Waymo to Park's office, a voicemail on the way)

// (C3.4, the dead air: Sal walks him into the paint booth, Jake talking the whole way (gen.mjs barks))
scene('M11.struggle', { title: 'The booth', clock: '19:06', light: 'rain-night', where: 'body-shop', kind: 'fight' }, `
JAKE/urgent: Big guy. Big guy! We can talk about this!
JAKE/urgent: I have a reservation! People will notice I'm gone!
`);

scene('M11.watch', { title: 'His wrist', clock: '17:12', light: 'rain-dusk', where: 'post-clinic', kind: 'cut', room: 'office-exec' }, `
> Jake will carry no wire. His cellular watch will hold an open call to Park's recorder, under her authorization. A borrowed office above the clinic on Post Street, rain sheeting down the glass, a tech fitting the watch to his wrist.
PARK*: He's old school. He'll take your phone. He won't think about your wrist.
JAKE: What if he does?
PARK: Then you're a man wearing a watch. Let him talk. He likes to talk. Don't argue with him.
JAKE: I'm going to argue with him.
PARK/deadpan: I know. Try to argue slowly.
`);

scene('M11.jensen', { title: 'The keys', clock: '17:30', light: 'rain-dusk', where: 'emb_mission', kind: 'cut', room: 'car-garage' }, `
> Under the Mega Corp tower on the Embarcadero, a private garage gone to shadow: three amber pendants on long cords, rain loud in the drains. Jensen Wong, CEO of Mega Corp, in his black leather jacket, waits beside a purple supercar with no badge on it anywhere.
JENSEN: Hotel Guy. Four million views, and you still come in through the side door.
JENSEN: You're meeting Detective Doug at six. Don't look surprised. Half this city's money comes through this building. So do half its secrets.
JAKE: Then you know what he wants.
JENSEN: He wants you small. You show up in a robotaxi, you're a passenger. Passengers sign things.
> He holds out a key fob, purple like the car.
JENSEN/deadpan: So don't show up as a passenger.
JAKE: Is that a company car?
JENSEN: Everything's a company car when it's your company.
JAKE: Okay. I'll bring it back.
JENSEN: Bring yourself back. The car's insured.
`);

scene('M11.grab', { title: 'Two blocks early', clock: '17:50', light: 'rain-dusk', where: 'market-st', kind: 'street' }, `
> Five fifty. Market Street in the rain. He leaves the purple car at the kerb two blocks from the meeting place, and two men in rain jackets fall in beside him, one on each arm. Kessler takes his phone out of his pocket like a pickpocket who doesn't care if you notice. They put him in Doug's car.
KESSLER: Hands where he can see them, Hotel Guy.
// Stage the ride as a mirror of Mission 03, shot for shot: the same seat, the same dashboard, the same streets, now in rain. A coffee is waiting in the cup holder.
`);

scene('M11.ride', { title: 'The last ride', clock: '18:00', light: 'rain-dusk', where: 'doug-car', kind: 'ride', note: 'the Mayor cut: the same argument, while the Mayor\'s own truck tries to kill the passenger: Doug has to outrun his own side, then hunts it' }, `
> The same seat. The same dashboard. The same streets, now in rain, the wipers keeping time. A coffee waits in the cup holder, sweating.
DOUG*: Thirsty?
JAKE*: No.
DOUG*: (almost fond) You could've bought your vegetables and gone home.
JAKE*: I tried.
JAKE/scared: Doug, he's back. The man with the teeth. He's right behind us.
DOUG/angry: That's my bumper he's hitting. I told him seven o'clock!
MAYOR/shout: Detective! Chat doesn't want paperwork! Chat wants a FUNERAL!
JAKE/shout: You KNOW him? You know the TEETH?
DOUG*: I knew it was Ray before you finished showing me that video.
+ I put you in this seat to find out what you had, and you had four seconds and a conscience. I could work with four seconds.
JAKE*: And the kid on the bike? ||| And the kid in the wrong jacket?
DOUG*: Teo would've done eighteen months and been fine. You wouldn't even give me that.
KESSLER: Three. Two.
DOUG/angry: Is that Kessler? Is that my guy, driving HIS truck?
JAKE/deadpan: Maybe he got a better offer.
KESSLER/deadpan: He pays double.
JAKE/shout: They're trying to kill YOU! You're in the CAR!
DOUG/shout: They're trying to kill you! I'm giving you a RIDE!
> Doug stands on the brakes, lets the truck go by, and goes after it.
DOUG/angry: That's it. Nobody puts a dent in my car but me. Hold the coffee.
JAKE: Are we chasing them? Doug, are we on the same SIDE right now?
DOUG: For two blocks. Sign the paper.
JAKE*: It didn't happen that way.
DOUG*: It happens the way it's written.
JAKE*: Then write it without me.
DOUG*: Then the grocer. Then Park. Every door I left open for you, you walked past.
JAKE*: You call those doors.
DOUG*: I call it mercy! Price has money. I had a badge and a city that eats its cops. So I learned the arrangements.
JAKE*: And Victor gets a bullet.
DOUG*: Victor gets what happens when you keep a book on people.
DOUG*: You have a son coming. Think about what he reads about his father.
JAKE*: I am. People like you are why nobody trusts anything, Doug. You didn't fix the system. You're what's wrong with it.
> Doug's composure breaks for the first time in the game. He hits the wheel and shouts.
DOUG/shout: You think I don't know what's wrong with it? I've been holding it up for twenty-two years with my bare hands!
~ 1.0
> Then he sees the green dot on Jake's wrist.
DOUG*: What is that?
JAKE*: It's a call. It's been a call since Market Street. Doug, you're not on mute.
MAYOR/hushed: Ohh. Somebody write that down. Never, ever let that man into a meeting.
// The plant for the last Goon Zoom.
> Doug tears the watch off and throws it into the rain. He turns under the freeway, the wipers the only sound.
`);

scene('M11.shop', { title: 'Nobody', clock: '19:00', light: 'rain-night', where: 'body-shop', kind: 'cut', room: 'body-shop' }, `
> A body shop under the freeway near the industrial waterfront. Roll-up door half open. Fluorescent tubes. A radio playing old soul. A local crew works there, three people Doug has kept out of prison for years: Auntie, who runs it, sixty, reading glasses and a shop apron; Sal, big and slow; and Junie, who is nineteen.
DOUG*: This is Jake. He's nobody. A drunk with no people. He wandered in here tonight and tried to rob you.
> He leaves an envelope on a tool chest.
DOUG*: (to Jake) You should've gone back to your hotel.
> He drives away. Sal walks Jake into the paint booth. The floor is covered in fresh plastic.
// Threat and helplessness, not torture. The scene turns on recognition, not on pain. Give the player a struggle that cannot be won.
`);

scene('M11.booth', { title: 'Say the thing', clock: '19:08', light: 'rain-night', where: 'body-shop', kind: 'cut', room: 'body-shop' }, `
JUNIE*: Hold up. Hold up. Auntie, look at his face.
AUNTIE*: I've seen his face. I'm trying to forget it.
JUNIE*: No, look. (He holds his phone beside Jake's head.) That's him. That's Hotel Guy. "Thirteen years. Do not disturb." That's the dude from {REDDIT}!
SAL*: Who?
JUNIE*: He booked a hotel for a week to play {GTA}. Four million people saw it. It's my lock screen.
JUNIE*: Say it. Say the thing.
~ 0.8
JAKE*: Thirteen years. Do not disturb.
JUNIE*: I took launch day off for this game, Auntie. I'm not killing the hotel guy.
AUNTIE*: Nobody asked what you took off. (She looks at the envelope.) He told me you were nobody. No people.
JAKE*: I have four million people. I have a wife, and a son on the way, and an inspector who heard every word he said in that car.
AUNTIE*: He hands me the most famous face in this city and calls him nobody. You know what that makes me, Sal?
SAL*: Stupid?
AUNTIE*: The one they arrest. (to Jake) He wasn't paying us to kill you. He was paying us to be the ones who did it.
> She makes the decision the way she would price a repair.
AUNTIE*: Get up. Junie, give him his shoes. And your phone.
JUNIE*: My phone?
AUNTIE*: You'll get another one. He has calls to make. (to Jake) You never saw this place.
JAKE*: I'm very good at forgetting addresses.
JUNIE*: Can I get a picture?
AUNTIE*: No.
> He takes one anyway.
// The fame that made Jake a public suspect on Day Five saves his life on Day Six. Nobody in this scene is a hero.
`);

scene('M11.rain', { title: 'Not saying it again', clock: '19:30', light: 'rain-night', where: 'body-shop', kind: 'street' }, `
> Outside, two of Doug's people are waiting in a car to confirm the job: Kessler and Jay. They see Jake walk out alive and come for him themselves.
JAY: He was supposed to come out in plastic.
KESSLER: Then he goes in the water. Same thing.
// The fight in the rain is desperate, and Jake loses it. He is hurt badly enough that it changes how he moves for the rest of the game.
> Then a patrol car slides in, lights and no siren, and Ruiz gets out with his weapon up.
RUIZ*: Step away from him. Step away! (to Jake) Get in. I said "he drew" once. I'm not saying it again.
`);

// ── Mission 12 ──
scene('M12.missing', { title: 'Done waiting in rooms', clock: '21:00', light: 'rain-night', where: 'ruiz-car', kind: 'call' }, `
> In Ruiz's patrol car, soaked, a hand pressed to his ribs. Dana is not answering. Six calls. Eight. Park calls him instead.
PARK: Dana walked out of my safe room an hour ago. She left a note on the coffee.
JAKE: What does the note say?
PARK: "Bad coffee." And under it: "Turn on the news."
JAKE/urgent: Doug's men are on every corner tonight, and she's going on television?
PARK/deadpan: She said you'd say that. She said to tell you she's done waiting in rooms.
// Not a disappearance: Dana taking control. The player should be scared for her for exactly as long as it takes her to call.
`);

// (the Mayor cut: M12.chase is gone: its beat plays in a chase or a Goon Zoom now)

scene('M12.dana', { title: 'The hood of my car', clock: '21:20', light: 'rain-night', where: 'ruiz-car', kind: 'call' }, `
> Junie's phone rings on the dash. The lock screen is Jake's own viral post.
DANA*: Jake.
JAKE*: Where are you? Did they...
DANA*: I'm sitting on the hood of my car in front of a live news truck at City Hall, with a cup of terrible coffee.
+ Two men followed me for six blocks. So I drove onto the sidewalk and parked under the brightest lights in the city. Let them try something on live television.
JAKE*: (laughing and crying) You parked on the sidewalk.
DANA*: I'm pregnant. I park where I want. Now listen. Park has everything: the video, the texts, the times. I gave it to her an hour ago.
+ That man does not get to decide the rest of our lives.
JAKE*: I'm done doing this alone.
`);

scene('M12.stock', { title: 'Where is the memory', clock: '21:40', light: 'rain-night', where: 'city-hall', kind: 'street' }, `
> Under the brightest lights in the city: Dana on the hood of her car, a news truck's mast up into the rain, Ruiz's patrol car pulled in behind. Park takes stock under an umbrella.
PARK: Ruiz's testimony. The watch recording. Your identification. The clinic's blood draw. The money trail.
DANA: My texts.
PARK: Your texts. That's a coordinated case.
PARK: Still missing: Victor, his book, and proof of who killed Mercer.
JAKE: Jenna's car. It sat thirty feet from him with every camera running. He thinks he can crush it.
PARK: Can he?
JAKE: It already uploaded. And the robotaxi outside Reyes Market. It waited for me the whole time.
PARK: That's a warrant. That's a warrant I can get by morning.
`);

scene('N6.ritual', { title: 'Night Six', clock: '01:00', light: 'late-night', where: 'halcyon', kind: 'ritual' }, `
PARK*: Every unit in the city thinks Hotel Guy ran. Nobody goes back to the hotel on the news. So that's where you're sleeping.
> The lobby at one in the morning. Ocampo slides a key card across the desk without being asked and does not say how long. Elevator. Fourteen. Ruiz sits in a chair in the hallway outside 1412.
> Jake takes the USB drive from the {PS5} and hands it through the door. He puts the ultrasound photograph inside his jacket.
RUIZ*: That thing you said. About the uniform.
JAKE*: Yeah.
RUIZ*: I've had it on all night and I can't feel it.
JAKE*: That might be the first good sign.
> The room phone rings. Not his cell. The room.
DOUG*: Still paying for that room, Hotel Guy. Might as well sleep in it.
JAKE*: They recognized me, Doug. Your crew. They'd seen the post.
DOUG*: (a long breath) Twenty-two years on these streets, and the internet saves you.
> The line goes dead. And then the television, which is off, turns pink.
`);

// ═══ DAY SEVEN · TUESDAY · CHECKMATE ═══

// (the Mayor cut: M13.morning is gone: its beat plays in a chase or a Goon Zoom now)

// (the Mayor cut: M13.partners is gone: its beat plays in a chase or a Goon Zoom now)

scene('M13.falls', { title: 'A single day', clock: '17:45', light: 'golden-hard', where: 'noodle-counter', kind: 'street' }, `
> Doug's support falls away in a single day. Auntie's shop is shuttered and empty, the roll-up door padlocked. Ruiz's locker at the station is cleared out.
> At the noodle counter on Hyde, the owner sets down a bowl and, for the first time in twenty-two years, a bill.
HOANG: Eleven fifty.
~ 1.2
> Doug looks at the slip of paper for a long time. He puts a twenty on the counter.
DOUG: Keep it.
HOANG: No. Your change.
> Hoang counts the change into Doug's palm, coin by coin. His hands do not shake.
`);

scene('M13.table', { title: 'Four buildings', clock: '18:10', light: 'golden-hard', where: 'post-clinic', kind: 'cut', room: 'office-exec' }, `
> Finding Victor takes three pieces: Mercer's last words about cold storage, the florist's port permit, and Dana, with the public contract filings from the hearing spread across a table in Park's borrowed office.
DANA: You know what's in public filings? Everything. Nobody reads them because they're boring. I'm pregnant and I can't drink. I read them.
DANA*: Price owns four buildings on the waterfront. One is refrigerated. It has a loading dock with a side door.
JAKE*: I know it. I've been there. I sat outside it on the second day and honked the horn for him.
~ 0.8
DANA: You honked for him.
JAKE: Twice. Very well. He said so.
`);

scene('M13.footage', { title: 'The neighborhood', clock: '18:20', light: 'golden-hard', where: 'post-clinic', kind: 'cut', room: 'office-exec' }, `
> The warrant return is in. Park plays two clips on a laptop turned so they can all see.
> Under the bridge, from Jenna's car: Doug, the foghorn, the second gun. Outside Reyes Market, from the waiting robotaxi: Doug's unmarked car, parked around the corner eleven minutes before the first emergency call.
PARK*: He wasn't in the neighborhood. He was the neighborhood.
// "I'm always in the neighborhood" (Mission 02) is answered.
~ 0.8
PARK: The team goes in at half past seven. Forty people and a warrant. You'll be in Ruiz's car, behind the tape.
JAKE: Okay.
PARK/deadpan: Don't "okay" me. I've been "okayed" by you before.
`);

// (C3.3, the owner's dead air: Ruiz's drive to the waterfront, the siren on; Jake leaves Dana a message in his earbuds)
// (the Mayor cut: M13.raid is gone: its beat plays in a chase or a Goon Zoom now)

scene('M13.dock', { title: 'Nothing, very patiently', clock: '19:20', light: 'golden-hard', where: 'cold-storage', kind: 'street' }, `
> Ruiz's patrol car at the end of Terry Francois, engine ticking after the long drive. The cold-storage building in the low sun: the loading dock, the gulls, the diesel, the side door with no handle on the outside. Nothing has changed since Day Two except who is looking.
> A refrigerated truck is backed up to the dock with its back doors open and its cooling unit running. Two men in hi-vis walk fast between the truck and the building and do not carry anything.
RUIZ: Team's ten minutes out, sir. They're stuck behind a wreck on the freeway. We hold here.
JAKE: That truck's running its cold.
RUIZ: It's a cold-storage place.
JAKE: Nobody runs the cold on an empty truck. They're not loading boxes. They're loading him.
// Attention, the thing Jake has done all week. He sat outside this building for Doug once. Now he is looking at it for himself.
~ 1.0
RUIZ: Ten minutes.
JAKE: In ten minutes that truck's on the freeway, and Victor's somewhere we never find him.
> Jake takes out Junie's phone. The lock screen is his own post. He opens the robotaxi app.
JAKE: How many of these things does the city have?
RUIZ: The robot cars? Hundreds. Why?
JAKE: Because they all stop exactly where you tell them. (He books four rides, under four names, all to one pickup: the gate.) And then they wait.
> At the end of the street the first white crossover glides in and stops across the gate, roof dome turning. A second noses in beside it. A third. A fourth. Hazards ticking, nose to tail. The truck's driver leans on his horn.
ROBOTAXI: I will wait here with my hazard lights on.
RUIZ: What are they going to do?
JAKE: Nothing. Very patiently.
`);

scene('M13.rocky', { title: 'Round two, round one', clock: '19:26', light: 'golden-hard', where: 'cold-storage', kind: 'street' }, `
> Jenna gets out of the back of Ruiz's car. She has not waited for anybody. The coat falls open in the wind off the water.
> On the dock, between the truck and the side door: Duke, his mask rolled up like a beanie, cracking seeds. Behind him a woman sits on a pallet with her elbows on her knees: no mask any more, a braided black ponytail, a snapped zip-tie still round one wrist.
DUKE/warm: Fur coat! Round two!
MANDI: Cute.
> Round two is shorter than round one. Duke ends it sitting against a forklift, zip-tied to it with his own tie, laughing.
DUKE/warm: Worth it, champ.
> The woman on the pallet stands up and rolls her shoulders. Rocky, a day out of a transport van with a bad door.
ROCKY: The van they put me in had a bad door.
ROCKY: Jenna Reyes. Jay said you'd come.
MANDI: Jay talks.
ROCKY: Jay drives. I fight. (the grin) Everybody on the block said you were the best.
MANDI: They said it about you.
ROCKY: So let's find out.
JAKE/hushed: Jenna.
MANDI: Go, Hotel. Get him. I've got the dock.
// Mandi meets her match: the one fight in the game she could lose. Jake goes to the door because she tells him to: she hands someone else the most important job.
> The fight is fast and even. Rocky lands the first two. Jenna lands the last one.
> Rocky on the boards, flat on her back, laughing at the sky. Jenna takes off her sunglasses.
MANDI/hushed: You were the best on the block.
ROCKY: (still laughing) Were.
> Jenna zip-ties her to the same forklift as Duke.
DUKE/warm: Hi, neighbor.
`);

scene('M13.door', { title: 'Doug\'s knock', clock: '19:41', light: 'golden-hard', where: 'cold-storage', kind: 'street' }, `
RUIZ: Sir. I can't go in with you. A cop walks in there before the warrant, and Price's lawyers own everything we find.
JAKE: Then it's lucky I'm not a cop.
JAKE: Wait in the car. When I'm at the side door, tap the horn twice.
RUIZ: Twice? Why twice?
JAKE: Because that's Doug's knock. He taught it to me on Thursday.
// Jake gives Ruiz the order Doug gave him on Day Two. The horn that made him an accomplice is now his key.
> From the patrol car, the horn: twice. The side door opens. It is Kessler, with plaster dust in his hair and a look like a man who has fallen off the end of a ruler.
`);

scene('M13.victor', { title: 'Wrapped in a moving blanket', clock: '19:34', light: 'golden-hard', where: 'cold-storage', kind: 'street' }, `
> Inside, the cold hits like a wall. Frost on the pipes, the smell of ammonia, aisles of pallets wrapped in plastic under blue lights. A forklift somewhere, beeping as it reverses. Voices on the far side of the floor, by the dock: men in a hurry.
JAKE/hushed: Okay. Every warehouse in every game I've ever played. The office is up a level, by the stairs, with a window over the floor. So the boss can watch.
// Thirteen years of games, used for the only thing they were ever going to be good for. The player reads the building the way Jake does; the office is exactly where he says.
> He finds the stairs. He finds the window, furred with frost. He finds the door.
> Victor is in a refrigerated office, wrapped in a moving blanket on a plastic chair, his reading glasses still on their cord. His lips are blue. His eyes open.
VICTOR*: Avocado man.
JAKE*: I owe you for the vegetables. I never paid.
VICTOR*: I wrote it down.
~ 1.0
> Victor opens the blanket. Inside it, against his chest, the cloth-bound book. The package they took from the store was a decoy: a bundle of old receipts. The real book he kept on his body for three days.
JAKE: Can you walk?
VICTOR: No.
JAKE: Okay. This is going to hurt one of us.
VICTOR: Both.
`);

scene('M13.carry', { title: 'You carry things for people', clock: '19:42', light: 'golden-hard', where: 'cold-storage', kind: 'street' }, `
> He gets Victor across his shoulders the only way his ribs allow, and carries him: down the stairs one at a time, along the aisle under the blue lights, past a man with a pallet jack who looks at them and decides he has seen nothing. The side door is still open. The gold light through it is the warmest thing in the building.
// The cost is in the body. Every step is the beating of Day Six. The player holds to keep walking; letting go sets Victor down to rest, and never drops him.
VICTOR/hushed: You carry things for people.
JAKE: It's a whole thing with me. Ask the news.
> Out onto the dock. The truck is still at the gate behind four white cars with their hazards on; its driver is out and arguing with one of them. Sirens on the freeway, close now. Two of the Goon Squad sit zip-tied to a forklift. Jenna is in the doorway, and she takes her grandfather's weight from Jake.
MANDI/hushed: I got him. Hotel. I got him.
// Mandi ends Act III in the cold storage's doorway holding her grandfather, having let Jake carry him (the bible's arc).
VICTOR: (pressing the book into Jake's hands) You keep it. You're good at carrying.
> Jake puts the book inside his jacket, against the ultrasound photograph.
@ 19:50 The sun is on the cranes.
> Then the grey sedan. It comes down the pier road the back way, past the robotaxis, no lights, no siren, and stops fifty yards off. Doug gets out alone. No partner. No radio. He looks at Victor in Ruiz's arms, and then at Jake's jacket.
DOUG/hushed: Hotel Guy.
// Jake could stay behind the patrol car with the team two minutes out. Doug wants the book, Doug has a gun, and Victor is between them. Jake walks away from Victor, out along the open dock toward the water, where Doug can see the jacket. Doug follows.
RUIZ/urgent: Sir! Where are you going?
JAKE: Get him warm, Mateo!
`);

// (C3.4, the climax: the fight at the water's edge talked through, each line at its second (gen.mjs FIGHT_AT))
scene('M13.fight', { title: 'Thirteen years', clock: '20:02', light: 'violent-dusk', where: 'water-edge', kind: 'fight' }, `
DOUG/angry: Come on, Hotel Guy. Show me thirteen years.
JAKE/urgent: I never played the fighting games, Doug!
DOUG: You're still standing. That's new.
JAKE: I learned from a cop.
DOUG/angry: Then you learned how to lose!
JAKE/shout: Not tonight!
`);

// (C3.4: the rain fight at the body shop talked through)
scene('M11.rainfight', { title: 'Easier', clock: '21:40', light: 'rain-night', where: 'body-shop', kind: 'fight' }, `
JAY: Stay down, Hotel. It's easier.
JAKE/urgent: Easier for who?
JAY: For me.
`);

scene('M13.edge', { title: 'The water\'s edge', clock: '20:00', light: 'violent-dusk', where: 'water-edge', kind: 'street' }, `
> Doug comes for Jake alone, with no partner, no radio and no one left to call: the end of a pier at the industrial waterfront, the sky behind the cranes the color of a burn.
> It is 8 p.m. On Junie's phone in Jake's hand, the news: Chief Che at a podium, grave and kind. Under him, Doug's own voice on the dispatch tapes, over and over: Four-David. Lost visual.
CHE: A single rogue detective who, for one week, let one black truck terrorize our city. Tonight he answers for it.
DOUG/hushed: Upstairs.
DOUG: Give me the book, Jake.
JAKE: Okay. No.
JAKE*: You didn't protect this city. You made it afraid of you.
DOUG*: It needed to be afraid of somebody!
// The fight is ugly, personal and short. Jake is the weaker man and already hurt. He wins by lasting.
`);

scene('M13.knees', { title: 'Ask me in thirteen years', clock: '20:08', light: 'violent-dusk', where: 'water-edge', kind: 'street' }, `
> Doug's pistol in Jake's hand and Doug on his knees on the wet boards, breathing hard.
JAKE/hushed: Breathe out slower than you breathe in, Doug. There you go.
DOUG*: Go ahead. It's what I'd do.
JAKE*: I know.
> Jake drops the gun into the Bay.
> Park and Ruiz arrive, and Ruiz puts on the handcuffs. Doug sees the bridge footage on Park's tablet.
PARK: Price is in cuffs at his own signing. And they're pulling the Chief's car over on the Embarcadero, with Wren Halloran's ledger on the warrant.
DOUG*: The car.
JAKE*: You were right about it. It can't judge.
JAKE*: It just remembers.
PARK: And we have a man in a pink mask. He says he's a stunt double, and he wants six days' pay for the trunk.
JAKE: Then where's the real one?
~ 1.0
> Nobody answers. They lead Doug away. At the car door he turns.
DOUG*: Was it worth it, Hotel Guy?
> Jake looks at Dana, who is waiting beside Park.
JAKE*: Ask me in thirteen years.
// The only mask that comes off is the decoy's. Do not imply that the city is fixed.
`);

// ── Mission 14 ──
scene('M14.home', { title: 'Fifty-eight minutes', clock: '23:00', light: 'clear-night', where: 'jake-house', kind: 'cut', room: 'kitchen' }, `
> Jake is home with Dana. Park has taken their statements and told them the legal case will outlast the week. Victor is with his family, and Ruiz is cooperating. The kitchen at eleven at night: one lamp on, the ultrasound back on the refrigerator door where it was all along.
DANA*: Do you know what day it is?
> He looks at his phone. Fifty-eight minutes.
JAKE*: It doesn't matter. I'm staying here.
DANA*: You've been waiting thirteen years.
JAKE*: I've got something better to wait for now.
> She puts his hand on her stomach.
DANA*: Go. One night of peace. You earned it, and frankly so did I. Come home in the morning.
~ 0.8
JAKE: You're sure.
DANA/tease: I'm sure I'd like four hours of sleep without a man with cracked ribs breathing at the ceiling. Go.
`);

scene('M14.counter', { title: 'Perfect ones', clock: '23:12', light: 'clear-night', where: 'jake-house', kind: 'cut', room: 'kitchen' }, `
> On the way he stops at a neighborhood grocery, buys fresh vegetables, doubles back and leaves them on the kitchen counter. He comes inside this time.
DANA*: (laughing) Broccoli.
JAKE*: And avocados. Perfect ones.
DANA: How do you know?
JAKE/warm: I trusted somebody.
`);

scene('M14.drive', { title: 'Only a place again', clock: '23:20', light: 'clear-night', where: 'jakes-car', kind: 'drive' }, `
> The last drive is the reward. For the first time in the game Jake drives his own car, for himself, with no pursuit, no enemies and no objective but the road.
> He passes Reyes Market, the grille down but a new hand-lettered sign taped to it: OPENING SATURDAY. Under it, a white coat: Jenna, with Victor's arm through hers. She turns round, pushes her sunglasses up, and smiles, the only smile of the week.
MANDI/tease: Drive like you're angry at the road, Hotel.
> City Hall, the dome lit gold. The waterfront. The restaurant where he met Price, its tables stacked. Each one is only a place again.
VICTOR: (a voicemail) Avocado man. The store opens Saturday. You still owe me for the vegetables. I wrote it down.
> A text from Park: "Statement typed. It's five lines long."
// The fifth line. Park asked for it on Day Three.
`);

scene('N7.ritual', { title: 'Night Seven', clock: '23:56', light: 'clear-night', where: 'halcyon', kind: 'ritual' }, `
> The ritual is whole again: lobby, elevator, key card.
OCAMPO: Mr. Fourteen-twelve. How long now?
JAKE: Four minutes.
OCAMPO: Then what are you doing talking to me?
> The key card works the first time. The same room, the {PS} beside the television, the controller where he left it, the skyline in the window: clear tonight, every light on, the bridge lit end to end.
> Under his post four million strangers are asking whether he made it. He turns the phone face down and answers one call.
DANA*: Did you make it?
JAKE*: With four minutes.
DANA*: Enjoy your game, Dad.
// "Congratulations, Dad" was a threat on Night Three. This is the same word, given back as a gift.
JAKE*: I love you.
DANA*: We love you too.
> He sets the ultrasound photograph beside the screen. He hangs the DO NOT DISTURB sign on the door. He sits and picks up the controller.
> 00:00:03. 00:00:02. 00:00:01.
> The television lights his face. We never see the screen. Jake starts to smile. Then the absurdity of the whole week lands on him, and he laughs until he cannot stop.
> Fade to black. HOTEL WEEK. He waited 13 years to play {GTA}. He spent a week living it.
`);

scene('M11.snacks', { title: 'The toast', clock: '06:17', light: 'dawn', where: 'halcyon', kind: 'fight', note: 'the Mayor cut: Duke was put on snacks in Act II: he is the room service, and he is in the way' }, `
> The fire exit onto Geary. Duke, a paper bag of avocado toast in each fist, delighted, then heartbroken.
DUKE/shout: Champ! You can't be here! I've got the TOAST!
JAKE/urgent: Duke, I'm only here for my wife!
DUKE/warm: I know! She's lovely! She did my taxes!
DUKE/shout: I gotta hit you, champ! It's work!
`);

scene('M11.dawnrun', { title: 'Passengers detected: three', clock: '06:20', light: 'dawn', where: 'halcyon', kind: 'chase', note: 'the Mayor cut: Dana rides, then Dana orders the chase' }, `
> Jenna's white sedan, downstairs, where she left it. Jake at the wheel in his socks. Dana beside him with the teacup still in her hand and the tea still in the cup. The Kastell comes out of the hotel garage behind them, signaling.
DANA: You're driving Jenna's car. In your socks.
JAKE/urgent: Are you hurt? Did they hurt you?
DANA: They gave me chamomile. One of them reads me the fire plan at night. Drive, Jake.
WHITEOUT/deadpan: White sedan. You have failed to signal.
ROCKY/shout: Jaaake! Checkout's not till eleven!
JAKE/scared: They're right behind us, and you're pregnant!
DANA/deadpan: I'm pregnant. I'm not luggage. Left. No, they closed that one.
JAKE: They closed all of them! Why is every sign pink?
DANA: That's not a closure, that's a route. I read permits for a living. Somebody wants us back at the hotel.
// P1: Gary's pink stamps steer them home, where Doug is waiting with a camera.
JAKE: They're turning off. We lost them. Oh, good. Oh, that's so good.
DANA/angry: No. Get them. The one in the glasses has my phone.
JAKE: You want me to CHASE the people who kidnapped you?
DANA/shout: It has Doug's whole face on it! Go!
JAKE/shout: Okay! Okay! I'm chasing the kidnappers! With my wife!
WHITEOUT/deadpan: We're being followed. That's illegal.
DANA: Faster. I've had two days of rules.
`);

scene('M11.jayrace', { title: 'Green light', clock: '17:42', light: 'rain-dusk', where: 'emb_mission', kind: 'chase', note: 'the Mayor cut: the supercar\'s debut: a race that is a lure' }, `
> The Embarcadero in the rain, pink and teal in the wet road. The blue coupe idles at the light beside him, its window down. One gloved hand taps the roof twice.
JAY/deadpan: That's Jensen's car. You drive it like a rental.
JAKE: It is a rental. It's the nicest rental there's ever been.
JAY: Green light, Hotel.
JAKE/urgent: I have a meeting. I'm not racing you. I'm NOT racing you!
JAKE/shout: I'm racing him! Chat, I'm racing him! It goes! Oh, it GOES!
MAYOR/shout: Look at him! Put that man in a purple car and he's got POSTURE!
JAKE/urgent: Why does the whole street have your voice?
MAYOR/warm: I'm in the lampposts, baby. I fund the lampposts.
> The coupe throws itself round in its own length. The grey van comes out of a side street to join it.
JAKE/scared: He turned around. Why do they always turn around?
MAYOR/shout: Because you FOLLOW, Hotel Guy! You followed a man on a DARE! I'm so proud!
JAKE/shout: The car's insured! I'M not insured!
JAY: Market Street, boss. He's all Doug's.
`);

scene('M12.hunt', { title: 'On him', clock: '21:02', light: 'rain-night', where: 'ruiz-car', kind: 'chase', note: 'the Mayor cut: the vote was for the sweepers, the bridge, the whole city: the city itself hunts him' }, `
> Ruiz's patrol car out of the body shop's lane. Every lamppost in Mission Bay clicks on at once and talks.
DISPATCH/deadpan: Attention. Street sweeping is now in effect. On him.
JAKE/scared: Did the street just say "on him"?
RUIZ/urgent: Which way, sir? Which way?
JAKE/shout: Away from the sweeper! Mateo, that's a street sweeper, and it's doing FIFTY!
DISPATCH/deadpan: Attention, driver. Your vehicle is being removed while in motion.
RUIZ/scared: That's my sergeant back there, sir. He taught me to parallel park.
JAKE: Stop calling me sir, Mateo, I'm a suspect!
RUIZ: Yes, sir.
DISPATCH/deadpan: Attention. The bridge is going up. It is for you.
JAKE/shout: They put up a BRIDGE? For ME?
RUIZ/scared: Do I stop for it, sir?
JAKE/shout: Do NOT stop for it!
GARY/scared: This is Gary Plum, Parking. I'd like it noted that I'm only reading the card.
JAKE: Who is GARY?
`);

scene('M12.gary', { title: 'On my break', clock: '21:06', light: 'rain-night', where: 'king_4th', kind: 'street', note: 'the Mayor cut: the little man of City Hall looks away, once' }, `
> King and Fourth, rain, the pound's pink floodlight. The purple supercar sits nose out at the kerb with a boot on the ground beside it and not on it. Gary Plum under a very small umbrella.
GARY/hesitant: Sir? That's your purple one. It was in a red zone, so I had it moved.
JAKE: You're Gary.
GARY/sad: I closed the streets. All week. That was me. I also ticketed you. Twice.
JAKE: Are you going to boot it?
GARY/scared: I'm supposed to. I've decided I'm on my break.
RUIZ: Take it, sir. I'll give them my taillights to follow.
`);

scene('M12.mychat', { title: 'My turn', clock: '21:08', light: 'rain-night', where: 'king_4th', kind: 'chase', note: 'the Mayor cut: he hunts the Mayor, the screens turn, the Mayor turns round' }, `
> Jake alone in the purple car. Ahead of him, lit pink from inside, the Kastell: Kessler driving, the Mayor out of the window to the waist, waving to both pavements.
JAKE/urgent: That's him. That's the teeth. He's in FRONT of me. Okay. My turn.
JAKE/hushed: Okay, chat. Just us. If you're still out there, I could really use you.
MAYOR/shout: Turn it around, Kessler! Let's give the people a HEAD-ON!
JAKE/shout: He's standing UP! He's standing up in the truck!
MAYOR/shout: Somebody hit him! Not you, Duke! Somebody GOOD!
DUKE/shout: That one was personal, champ! I'm sorry! It was the angle!
MAYOR/shout: Is nobody going to hit this man? We have a BUDGET!
JAKE/urgent: One-way street. I'm taking it the wrong way. They can't follow me the wrong way.
JAY: Lights. Lane. Gone.
JAKE: He followed me the wrong way. Okay. Then he'll meet a bus.
`);

scene('M12.twist', { title: 'They\'re MY chat', clock: '21:08', light: 'rain-night', where: 'king_4th', kind: 'vcall', note: 'the Mayor cut: T1, mid-chase, on every screen in the street and on Junie\'s phone' }, `
> Every billboard, bus shelter and taxi roof on the street turns pink. The grin. The diamonds.
MAYOR/warm: Of COURSE they're out there, baby. They're MY chat.
JAKE: ...What?
MAYOR/tease: Who'd you think you were talking to all week? Yourself? Episode six, Hotel Guy! Say hi to four million people!
> The vote, across every screen: KILL HIM, 88%.
JAKE/hushed: Eighty-eight percent for what?
MAYOR/warm: To kill you! It was ninety, till you got cute. Chat decides. The Mayor builds.
JAKE/hushed: I told them everything. I told them about the baby.
MAYOR/hushed: And they CRIED, Hotel Guy. Best numbers of the year.
`);

scene('M12.bus', { title: 'The bus', clock: '21:24', light: 'rain-night', where: 'city-hall', kind: 'chase', note: 'the Mayor cut: the bus the story promised, at last: no fire, one blue coupe folded under a bumper' }, `
> Behind him, through the intersection, the blue coupe, the wrong way, and the Folsom bus, the right way.
JAY/deadpan: Lights. Lane. Bus.
MAYOR/shout: That's a BUS! That's MY bus! I FUND that bus!
`);

scene('N6.tv', { title: 'It\'s never off', clock: '01:12', light: 'late-night', where: 'room-1412', kind: 'vcall', note: 'the Mayor cut: the Mayor and Jake alone, for the first time' }, `
MAYOR/hushed: Shh. Don't get up. You look comfortable.
JAKE/scared: That television is off.
MAYOR/warm: It's never off, baby. You waited thirteen years. I only found you on Tuesday, and I can't sleep either.
JAKE: What did I ever do to you?
MAYOR/tease: To me? Nothing! You did it FOR me. Everywhere you go, somebody gets arrested. You're the tidiest man in this city.
// The plant for House Cleaning: he is the broom.
JAKE/hushed: Then let me go home.
MAYOR/hushed: Tomorrow we kill you, Hotel Guy. By the water. Big finish. Wear something with a collar.
`);

scene('M13.zoom', { title: 'Goon Zoom: shared calendar', clock: '17:30', light: 'golden-hard', where: 'halcyon', kind: 'vcall', note: 'the Mayor cut: three crews book one pier' }, `
> GOON ZOOM. Day Seven. The Mayor already in the parade sash. Doug in his car, camera off until it isn't. The ceiling fan.
DOUG/angry: Before we start. Somebody on this call put a truck through my bumper.
MAYOR/warm: And you drove BEAUTIFULLY. Eight o'clock, babies! Everybody brings a truck, nobody hits anybody. Who's got the pier?
DOUG: I've got the pier.
PRICE: No, I was told, quite clearly, that I had the...
> Price freezes.
THE VOICE: My people are already there.
GARY/hesitant: I closed the pier. For the parade.
~ 0.8
MAYOR/hushed: So that's all of us. The same pier. The same minute.
KESSLER: Three. Two.
MAYOR/shout: THIS is why we have a SHARED CALENDAR!
`);

scene('M13.truckrun', { title: 'The hostage is confused', clock: '18:50', light: 'golden-hard', where: 'emb_bryant', kind: 'chase', note: 'the Mayor cut: Jake hunts the truck, the whole department hunts Jake' }, `
> He is not in Ruiz's car behind the tape. He is in the purple one, on the Embarcadero, and Ruiz is in the passenger seat holding the door handle with both hands.
RUIZ/urgent: That's the truck. Cold storage, reefer running.
JAKE/urgent: If it reaches that dock before us, Victor's gone. Hold on to something.
RUIZ: I'm holding on to everything, sir. Every unit in the city is behind us.
JAKE: How many is every?
RUIZ/scared: All of them. Some of them I've never met.
DISPATCH: All units, Hotel Guy sighted. Approach with caution.
JAKE/shout: Tell them I'm chasing the BAD one!
RUIZ/urgent: Dispatch, this is Officer Ruiz. He's chasing the bad one.
DISPATCH/deadpan: All units. Officer Ruiz has been taken hostage.
RUIZ/urgent: I'm NOT a hostage!
DISPATCH/deadpan: All units. The hostage is confused.
JAKE: Eyes on the road, Mateo.
RUIZ: You're driving, sir.
RUIZ/urgent: Pier's closed! There's a sign! It's pink!
JAKE/shout: EVERYTHING'S been closed since WEDNESDAY!
`);

scene('M13.stitch', { title: 'One call', clock: '18:56', light: 'golden-hard', where: 'emb_bryant', kind: 'call', note: 'the Mayor cut: Stitch flips mid-chase, and gives him the link' }, `
> Junie's phone, on the dash, sliding. A holding cell, a pay phone, a woman with reading glasses on a chain who has never once raised her voice.
STITCH: Hotel Guy. Wren Halloran. I get one call, and I'm spending it on you.
JAKE/shout: I'm in a CAR CHASE, Wren!
STITCH: I've put forty-one stitches into men who said they fell down stairs.
STITCH: Every one of them got a coin after. I wrote down who, and when, and who handed it over. (beat) It isn't Doug's handwriting on the last page.
STITCH/deadpan: The ink is pink. I also keep the minutes of their meetings. Would you like the link?
`);

scene('M13.one', { title: 'One', clock: '19:30', light: 'golden-hard', where: 'cold-storage', kind: 'street', note: 'the Mayor cut: three crews, one gate, four polite taxis, and Kessler finally finishes' }, `
> Nose to nose at the gate, every engine running: the Mayor's parade truck with a throne on it, Doug's unmarked sedans, the Chief's patrol cars. In the middle of all of it, four white robotaxis with their hazards ticking.
MAYOR/shout: Who parked FOUR TAXIS across my PARADE?
GARY/hesitant: They're within their rights, sir. They have their hazards on.
> Two knocks from the Kastell's trunk. Gary, who has had six days of this, opens it.
GARY/scared: Sir, there's a man in your trunk. He's dressed as you.
MAYOR/deadpan: That's my stunt double. Put him back.
GARY/hesitant: And I'll need you to move the float. It's a red zone.
> He tucks the ticket under the parade truck's wiper. Nobody else breathes.
MAYOR/hushed: Not now, Gary. Everybody very calm. Nobody do anything.
KESSLER: Three. Two.
~ 1.2
KESSLER/warm: One.
> Everything hits everything.
`);

scene('M13.onerun', { title: 'Everybody follow me', clock: '19:33', light: 'golden-hard', where: 'cold-storage', kind: 'chase', note: 'the Mayor cut: he drags all three crews off the dock and round the block, then the Mayor runs' }, `
MAYOR/shout: He SAID it! Six days! He said ONE!
JAKE/shout: Everything just hit everything!
JAKE/urgent: Okay. Okay. Follow me. Everybody follow me. Nobody look at the dock.
GARY/scared: Would everyone involved please exchange insurance!
MAYOR/shout: That's my crew hitting my crew! Who's filming this? Are we ALL filming this?
DISPATCH/deadpan: All units. The pier is closed. All units are now on the pier.
MAYOR/tease: Left is lovely at this hour, baby!
JAKE/deadpan: Never take the left.
MAYOR/hushed: We're leaving. Why are we leaving? Why am I DRIVING?
JAKE/shout: Hey! HEY! Where's my PARADE?
MAYOR/shout: He's chasing ME! Chat, he's chasing ME! This is the best night of my LIFE!
MAYOR: I'm fine! Everybody, I'm fine! That was the stunt double!
`);

scene('M13.count', { title: 'After one', clock: '19:43', light: 'golden-hard', where: 'cold-storage', kind: 'fight', note: 'the Mayor cut: Kessler\'s ending' }, `
KESSLER/angry: You're late, Hotel Guy. One. One. What comes after one?
JAKE/urgent: Nothing comes after one! That's the whole point of one!
KESSLER/scared: I've never been past it.
JAKE: Sit down, Kessler. You got hit by a parade.
`);

scene('M13.bookrun', { title: 'No more road', clock: '19:54', light: 'violent-dusk', where: 'cold-storage', kind: 'chase', note: 'the Mayor cut: the last chase: one car, one man, the book on the seat' }, `
DOUG/angry: That's MY book, Hotel Guy!
JAKE/shout: It's VICTOR'S book!
DOUG: You want to lose me? In my city? I taught you these streets!
JAKE/shout: You taught me the radio, too! Four-David! Lost visual!
DOUG/shout: That's my LINE!
DOUG: Nobody's coming, Jake. It's you and me and the water.
JAKE/hushed: There's no more road. Okay. There's no more road.
`);

scene('M13.waiting', { title: 'Goon Zoom: the waiting room', clock: '20:04', light: 'violent-dusk', where: 'water-edge', kind: 'vcall', note: 'the Mayor cut: Z6: Jake gets into the meeting, and it goes out live to the whole city' }, `
> Doug is down on the wet boards. His phone has slid out of his coat, face up, ringing pink. Jake picks it up, and opens the link Stitch gave him. HOTEL GUY IS WAITING TO BE LET IN.
MAYOR/shout: Eight oh four! Who's dead? Somebody tell me somebody's DEAD!
STITCH: There's one person in the waiting room.
MAYOR/urgent: Nobody lets him in. Nobody EVER lets that man into a meeting!
JAKE: Hi. Sorry. First time, long time. Is this being recorded?
STITCH: Every meeting is. I keep the minutes.
JAKE: Great. Where does it go?
STITCH/deadpan: Everywhere. I changed the setting.
> Behind the call the screens of the city come on, one street at a time.
PRICE/scared: Wait. Are we live? Because I paid for every bit of this, and I want that off the record.
JAKE/deadpan: You're not on mute, Nolan.
THE VOICE: End the meeting. Which one is "end the meeting"?
> The ceiling tilts. A hand, a desk, a chin.
JAKE: Hi, Chief. We can all see you now.
GARY/sad: I'd just like to say I've loved working with everyone.
MAYOR/hushed: Somebody look at the poll.
STITCH: Let him cook. Ninety-seven percent.
~ 1.0
MAYOR/warm: They love you. Ohh, that hurts. That's beautiful. All right, Hotel Guy. Season two.
JAKE: There's no season two.
MAYOR/shout: Chat decides, baby!
`);

scene('N7.roll', { title: 'Goon Zoom: roll call', clock: '24:00', light: 'clear-night', where: 'halcyon', kind: 'vcall', note: 'the Mayor cut: House Cleaning: Hotel Guy was never the target, he was the broom' }, `
> Black. Then pink. GOONSTOWN, LEADERSHIP WEEKLY. Six tiles.
MAYOR/warm: Good evening, leadership. Roll call. Nolan Price?
MAYOR: Fifth Floor?
MAYOR/tease: Detective? No? Not even from the car?
MAYOR: And my counter. He got to one. I cried.
MAYOR/hushed: A week ago every one of you had a piece of my town. Look at all this room.
MAYOR/warm: He thinks we were trying to get rid of him. Baby. He was the BROOM.
~ 0.8
MAYOR: Leadership weekly. Attendance: me.
GARY/hesitant: And me, sir. I couldn't find the button.
~ 1.0
MAYOR/warm: Gary. You're Chief now. Motion carries.
`);

scene('M11.taxi', { title: 'Twenty-five', clock: '17:00', light: 'rain-dusk', where: 'robotaxi', kind: 'taxi', note: 'the Mayor cut: the offer comes while a van tries to put the taxi on its roof' }, `
> The grey van is against the taxi's back window. The taxi puts its hazards on.
ROBOTAXI: A vehicle is touching our bumper. I have filed a report.
ROBOTAXI: The speed limit here is twenty-five miles per hour.
JAKE/hushed: Please don't be polite. Not today.
`);
