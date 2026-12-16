// Hotel Week, ACT I: Days One and Two (Mission 01 to Mission 04, Nights One and Two). Notation: dsl.mjs.
// Day One is warm daylight, quiet humour, optimism, safe until the first gunshot. Day Two is bright, kinetic and
// seductive, with a trace of unease: the player should love riding with Doug, and every favour is being filmed.
import { scene } from './dsl.mjs';

// ═══ DAY ONE · WEDNESDAY · A PERFECTLY ORDINARY DAY ═══

// (C5, the owner 7 Dec: "delete Det. Doug from opening cutscene, go straight to Mega Corp conference call": the opening
// (the bridge out of the fog, Hyde Street's noodle counter, Hoang and Doug) is out of the script; the game's opening is
// the air, Jake's card and the title (gen.mjs), then M01.call)

scene('M01.call', { title: 'Out of office', clock: '18:44', light: 'dusk', where: 'room-1412', kind: 'vcall' }, `
> Jake at the desk in yesterday's shirt and a fresh collar, the curtains shut, the laptop angled so the unmade bed is out of frame. Three tiles: the Mega Corp Inc. leadership team.
// The same gallery the Mayor will use. The wholesome one first.
PRIYA/muted: So the bridge round closes Friday, and the second tranche lands against the pilot numbers, which is why the number moved.
JAKE*: Priya. Priya. You're on mute.
PRIYA*: ...which is why the number moved. Sorry. Did you get any of that?
JAKE*: I got the part where your lips moved with great confidence.
MARCUS*: My kid showed me your post at breakfast. Four million views. You're a meme, Jake. You're Hotel Guy. All this for a video game.
JAKE*: For the video game. I've waited thirteen years. I have waited longer for this than I've been married.
MARCUS/tease: Go. Get out of here. If the building catches fire we'll email.
JAKE: If the building catches fire, put it on mute.
> He ends the call. The tiles go dark one by one. On the door handle, the sign from the photograph: DO NOT DISTURB.
`);

scene('M01.dana', { title: 'The errand', clock: '19:30', light: 'dusk', where: 'room-1412', kind: 'call' }, `
> The phone rings over the countdown. DANA. A photo of her laughing at something off camera, a spoon in her hand.
JAKE: Room fourteen-twelve. Gaming suite.
DANA*: Did you unpack the {PS} before your clothes?
JAKE*: The {PS} doesn't wrinkle.
DANA*: I sat through every launch, every board meeting and every "five more minutes." The least you can do is buy vegetables before you disappear.
JAKE*: Name them.
DANA*: Broccoli, tomatoes, peppers and avocados. Reyes Market, in the Tenderloin. It's six blocks from your fancy hotel.
JAKE*: And then?
DANA*: Just leave them on the doorstep. You don't even have to come inside.
~ 0.7
JAKE: Okay. That's a strange thing to say to your husband.
DANA/warm: It's a strange week. Avocados, Jake. Ripe, not soft. Squeeze them the way you'd check on a sleeping baby.
JAKE: I've never checked on a sleeping baby.
~ 0.6
DANA: Gently. That's the whole trick.
// She nearly tells him. He hears only avocados.
> She hangs up first. On the kitchen counter behind her, the refrigerator door. We do not see what is on it.
`);

scene('M01.ride', { title: 'The long way round', clock: '19:50', light: 'dusk', where: 'robotaxi', kind: 'taxi', note: 'the Mayor cut: Duke and Jay tail their star to check the casting; the Waymo obeys every law while they do' }, `
> A white electric crossover glides to the kerb on Geary, its roof dome turning. No one in the driver's seat.
ROBOTAXI: Welcome, Jake. Your trip has two stops. Please fasten your seat belt.
JAKE: Hi. Yes. Belt. Sorry, I never know if I'm supposed to say thank you.
ROBOTAXI: A road closure ahead. Updating your route.
JAKE/deadpan: Take your time. I have a hundred and forty-eight hours.
> In the mirror, a grey van with its lights off. Its side door slides open. An enormous man in a black beanie leans out of it and waves.
DUKE/shout: That's him! Jay, that's HIM! That's the hotel guy! Can I wave? I'm waving!
JAY/deadpan: We're a secret, Duke.
JAKE: There's an enormous man waving at me.
ROBOTAXI: Another road closure ahead. Updating your route.
JAKE/urgent: He's getting closer. Could we go faster? He has seeds. He's throwing seeds at us.
ROBOTAXI: The speed limit here is twenty-five miles per hour.
DUKE/shout: Champ! Big fan! Thirteen years! Roll down your window, champ, I just want a picture!
JAKE/scared: Okay. Okay. Chat, the internet has found me, and it drives a van.
ROBOTAXI: A vehicle is touching our bumper. I have filed a report.
JAY: That's close enough. Lights. We're gone.
DUKE/sad: I didn't get the picture.
JAKE: They just left. Why would they just leave?
ROBOTAXI: Arriving at your first stop. I will wait here with my hazard lights on.
JAKE: Don't go anywhere.
ROBOTAXI: I will wait.
> Hazards ticking. Reyes Market: a green awning, crates of fruit stacked on the pavement, pink light from the nail salon sliding over the wet street.
`);

scene('M01.feed', { title: 'The comments', clock: '17:20', light: 'afternoon', where: 'robotaxi', kind: 'feed' }, `
> The comment feed under the post, as the player scrolls it in the back of the car.
// The internet loves him today. Every one of these will be read again on Day Five, when it has turned.
`);

// ── Mission 02 ──
scene('M02.aisle', { title: 'Produce', clock: '20:10', light: 'night', where: 'reyes-market', kind: 'street' }, `
> Inside Reyes Market: one long room, warm and cramped. A radio playing a ballgame low. Two other customers: a mother with a toddler on her hip, an old man buying lottery tickets.
> Behind the counter, Victor Reyes, seventy, reading glasses on a cord, writing in a small cloth-bound book. When the bell rings he closes it.
JAKE: Hi. Sorry. Avocados. How do I know if they're ripe?
VICTOR: You don't. You trust me.
JAKE: Okay. Which ones would you trust?
VICTOR: These. Not those. Broccoli is good today. Peppers, yesterday.
JAKE/warm: My wife's going to think I know what I'm doing.
VICTOR: She won't.
> Jake laughs. Victor doesn't, but something in his face allows that it was a joke. Jake weighs an avocado in each hand. The bell rings again.
`);

scene('M02.robbery', { title: 'Two masked men', clock: '20:13', light: 'night', where: 'reyes-market', kind: 'street' }, `
> Two men in black masks and work gloves. The shorter one stays at the door and owns the room in one sweep of a pistol. The other goes straight down the aisle to the counter.
KESSLER/shout: Down. Everybody down! Phones on the floor, face down!
> Jake is on the floor behind the produce bin with an avocado still in his hand. The toddler starts to cry. The mother covers his mouth with her palm and her own eyes are huge.
MASKED MAN*: Not the register, old man. The paper. Price wants his records back.
VICTOR*: I don't know anybody named Price.
MASKED MAN*: You know him well enough to keep a book on him.
// The man is not a robber. He is sweating through the mask; he talks too much for a robber. He has been told to frighten, not to shoot.
MASKED MAN/urgent: Don't make this a thing, okay? Nobody wants this to be a thing. Just give me the book.
> Victor does not give him the book. He puts both hands flat on the counter. Then one hand goes under it, toward the phone, and the masked man grabs his wrist, and they struggle over the counter, and the gun goes off.
~ 1.2
> The sound is enormous in the small room, and then there is no sound at all. Victor goes down behind the counter.
KESSLER/urgent: What did you do? What did you do?
> The two men snatch the cash from the open register and a small package wrapped in brown paper and tape from the shelf under it, and run.
> Outside, through the front window, the shooter passes the waiting robotaxi with its hazards ticking. He drags the mask up to breathe. For four seconds his face is bare in the gold light.
> Jake's phone is already up. He films the four seconds through the glass. He sees the face with his own eyes too: a heavy jaw, a scar through one eyebrow, a man of forty who looks as if he is going to be sick.
`);

scene('M02.towel', { title: 'The dish towel', clock: '20:14', light: 'night', where: 'reyes-market', kind: 'street' }, `
> Jake crawls round the counter. Victor is on his back between the shelves, a dark wet patch spreading under his shoulder. A dish towel hangs off the coffee machine. Jake folds it and presses it down hard with both hands, and calls the ambulance with his chin on the phone.
JAKE/urgent: Hi. Yes. Reyes Market, Ellis Street. A man's been shot. He's breathing. He's talking. Please hurry.
VICTOR*: They came back for the records.
JAKE*: Don't talk. Help's coming.
VICTOR*: That's what I'm afraid of.
> Jake doesn't understand it yet. He presses harder.
JAKE/hushed: Stay with me. Tell me about the avocados. Which ones were the good ones?
VICTOR: The ones you dropped.
`);

scene('M02.doug', { title: 'Ninety seconds', clock: '20:15', light: 'night', where: 'reyes-market', kind: 'street' }, `
> Ninety seconds later the door opens and Detective Doug walks in. Plain clothes, badge on his belt, a big man who moves like a smaller one. He does not run. Running would frighten people.
DOUG/warm: Okay. Everybody's okay. Ma'am, you're fine, he's fine, sit right there. Sir, put the tickets down, you won.
> The room breathes out. Doug kneels by Victor without hurry, checks the towel, checks the eyes, speaks into his radio in a code nobody else in the room can follow.
DOUG: Victor. It's me. You're going to hate the ambulance food.
> Victor looks at Doug for a long moment and says nothing. Then Doug turns to Jake.
DOUG*: You the one who called it in?
JAKE*: Yes. I'm... yes.
DOUG*: You did good. Most people film it and leave. You stayed. What's your name?
JAKE*: Jake.
DOUG*: Detective Doug. (He looks again.) Hold on. I know that face. You're the hotel guy. My nephew sent me your post.
+ Okay. Breathe out slower than you breathe in, Jake. There you go. Now tell me what you saw.
JAKE*: I saw his face. One of them. I got some of it on my phone.
DOUG*: Show me.
> Doug watches the clip twice. His face does not move. He knows the man at once, and gives nothing away. He hands the phone back like a gift.
JAKE*: You got here fast.
DOUG*: I was in the neighborhood. I'm always in the neighborhood.
`);

scene('M02.favor1', { title: 'The first favor', clock: '20:19', light: 'night', where: 'reyes-market', kind: 'street' }, `
> The paramedics wheel Victor out. Doug's hands are full: the radio, a notebook, a pen in his teeth.
DOUG*: Do me a favor, Jake. That black box under the counter, the camera recorder. Carry it out to my car. I don't want it walking off.
JAKE: The... this? It's still plugged in.
DOUG: Pull it. It's not going to bleed.
> The player carries the store's security recorder out through the door, past the crowd behind the tape. Across the street, phones come up. Someone shouts it: Hotel Guy! Someone films him walking out of a crime scene with the cameras under his arm.
// The player should enjoy this. It is a small, useful thing for a good cop. It is the first frame of the footage that will frame him.
`);

scene('M02.ridein', { title: 'Ride with me', clock: '20:24', light: 'night', where: 'reyes-market', kind: 'street' }, `
DOUG*: Patrol has a guy four blocks from here who fits. If it's him and you say so, nobody else gets shot tonight. Ride with me. Ten minutes.
JAKE*: I have groceries. My wife is waiting on...
DOUG*: (looking in the bag) Broccoli. Peppers. Avocados. We'll get you home before those avocados go bad.
~ 0.5
JAKE: Okay. Ten minutes.
> Jake gets into the passenger seat of the unmarked car. He ends the robotaxi trip from his phone. Outside, the empty white car stops its hazards and pulls away, patient, into the evening.
ROBOTAXI: Your trip has ended. Thank you for riding.
`);

scene('M02.witness', { title: 'We have a witness', clock: '20:26', light: 'night', where: 'mercer-car', kind: 'cut' }, `
> Doug says into the radio a string of numbers and letters Jake cannot follow, and gets out "to check one thing". He stands on the corner with his back to the car, phone at his ear.
> Cut to: a parked car four blocks away. A man in the driver's seat with his collar soaked through. On the passenger seat beside him, a black mask and a small package in brown paper. His phone rings. He stares at it until it nearly stops.
// The player now knows something Jake does not. Doug is tied to the shooter. Play every scene after this as dread, not mystery.
DOUG*: (on the phone) We have a witness.
MERCER/scared: Doug, I didn't, he grabbed my...
DOUG/hushed: Not on the phone, Ray. Sit there. Don't move the car.
`);

scene('M02.circle', { title: 'The runner', clock: '20:34', light: 'night', where: 'doug-car', kind: 'chase', note: 'the Mayor cut: the friendly patrol is a hunt, then they are the ones hunted, and Doug loses it on purpose' }, `
> Doug drives the Tenderloin with one wrist on the wheel. Two corners in, a charcoal coupe with its lights off pulls out ahead of them.
DOUG: There he is. That's our runner, Jake. Hold on to your broccoli.
JAKE/scared: We're chasing him? I thought we were looking at him!
DOUG/warm: This is how you look at them. You want some water? There's water in the door.
JAKE/shout: Watch the road!
DOUG: Where do you work, Jake? When you're not hiding from work.
JAKE/urgent: Mega Corp! Software! Why are you asking me that NOW?
DOUG/warm: Helps people relax. What floor they got you on, up at that hotel?
JAKE/shout: Fourteen! BUS! There's a bus!
`);

scene('M02.door', { title: 'The doorstep', clock: '21:02', light: 'night', where: 'jake-house', kind: 'street' }, `
> Guerrero Street, neon from the corner bar on the wet palms. Doug parks across Jake's driveway with the engine running and a bullet hole in the door.
> Jake sets the bag on the doorstep and turns to go. The door opens anyway. Dana, barefoot, a pencil through her hair, her hand flat on the frame so it only opens a foot.
DANA*: Why is there a cop parked in front of our house?
JAKE*: There was a robbery at the market. I'm fine. I'm a witness.
DOUG*: (from the car window) Evening, ma'am. Your husband's a hero. Kept a man alive with a dish towel.
DANA*: He can't keep a houseplant alive.
DOUG*: (laughing) I like her.
DANA*: (low, to Jake) Leave it to the police.
JAKE*: I am. That's the police.
DANA*: That's one of them.
~ 0.8
DANA/hushed: There's a bullet hole in his car, Jake.
JAKE: He says that's how they say hello.
DANA: Go back to your hotel. Play your game. Please.
> She takes the bag and closes the door on him. Gently.
DOUG: I'll need a statement. Sign here. It's four lines, the good ones always are.
JAKE/deadpan: You wrote it before I said anything.
DOUG/warm: City time. You'll get used to it.
`);

// (the Mayor cut: the four-line statement is signed at the doorstep now, M02.door)

scene('N1.ritual', { title: 'Night One', clock: '23:34', light: 'night', where: 'halcyon', kind: 'ritual' }, `
> The ritual, for the first time. The lobby: marble, a night clerk with reading glasses on his forehead.
OCAMPO: Mr. Fourteen-twelve. How long now?
JAKE: A hundred and forty-four hours.
OCAMPO: My grandson says it's a hundred and forty-three.
JAKE: Your grandson's in a different time zone.
> The elevator. The key card: green light on the second try. Room 1412. The countdown on the phone: 144:00:00. The window: the city, its lights, the fog swallowing the bridge.
> A text from Dana: "The avocados are perfect. Who is that man?"
> He doesn't answer it. He sits on the end of the bed and watches his four seconds of footage again. The mask comes up. The jaw. The scar through the eyebrow. Again. Again.
@ 03:40 The broken part of the ritual is small: he does not sleep.
`);

// ═══ DAY TWO · THURSDAY · WELCOME TO THE CITY ═══

scene('M03.coffee', { title: 'Two iced coffees', clock: '19:30', light: 'dusk', where: 'halcyon', kind: 'street' }, `
> Half past seven in the evening. Fog coming in under the neon. Doug is outside the hotel, leaning on a car with a new door on it, an iced coffee in each hand.
DOUG*: Vietnamese iced coffee, from Larkin Street. Best thing in the Tenderloin that's legal. They picked somebody up. I need your eyes.
JAKE: You actually brought coffee.
DOUG/warm: I said I would. Get in, it's melting.
// He keeps every small promise. That is how the big ones get believed.
`);

scene('M03.ride', { title: 'Five cities', clock: '19:36', light: 'dusk', where: 'doug-car', kind: 'ride' }, `
> They drive. The fog thins to a white glare. Doug drives the way some men play piano, without looking at his hands.
DOUG*: So what does a Hotel Guy do when he's not in a hotel?
JAKE*: Artificial intelligence. I build companies that build software that... it's easier if I say robots.
DOUG*: Robots. Like the cars with nobody in them.
JAKE*: Like those.
> A {WAYMO} sits at the light beside them, empty, dome turning. Doug looks at it the way he would look at a man in a hoodie.
DOUG*: You can automate a car. You can't automate judgment.
JAKE*: Depends who's doing the judging.
DOUG*: (laughing) Okay. Okay, Hotel Guy. I'm going to enjoy you.
> They drive the Tenderloin and Civic Center. Pigeons explode off the plaza. The gold dome sits in the windshield like a coin.
DOUG*: People think this is one city. It's five, stacked on the same forty-nine square miles.
+ The city of venture capital. The city of working people. The city of political ambition. The city of addiction and desperation.
JAKE*: That's four.
DOUG*: The fifth is the people who know how the other four really work. It's a small town. I'm the sheriff.
~ 0.6
JAKE: Does the sheriff have a deputy?
DOUG: He's got a passenger. Drink your coffee.
`);

scene('M03.noodle', { title: 'Like family', clock: '20:06', light: 'dusk', where: 'noodle-counter', kind: 'street' }, `
> Kim's, a noodle counter on Hyde Street, named for Mr. Hoang's late wife: eight stools, a steam window, a calendar from a bank that no longer exists. Pho. The owner, Mr. Hoang, comes round the counter to take Doug's hand in both of his.
HOANG: Detective Doug. And a friend. Sit, sit.
DOUG: This is Jake. He's famous.
HOANG: Famous for what?
JAKE: Staying in a hotel.
HOANG: Hm. In America that's enough.
> Two bowls. Doug reaches for his wallet; Hoang pushes it away with real force, laughing. Jake reads it as respect. Hoang's hands shake when he sets the bowls down. The broth shivers.
// Jake sees love. The player sees the hands.
DOUG: Every time. Twenty-two years, he's never let me pay.
HOANG: Never. Never.
`);

scene('M03.favors', { title: 'Three favors', clock: '20:20', light: 'night', where: 'doug-car', kind: 'ride' }, `
> Three favors follow. Each one is a small, fun, interactive beat. Each one is filmed by somebody, because strangers film Hotel Guy wherever he goes.
@ 20:22 A sidewalk on Hyde Street.
DOUG*: Hold that a second.
> Doug bends to tie his shoe and hands Jake a thick envelope. Jake holds it on the sidewalk for ten seconds. A teenager across the street is filming the hotel guy holding an envelope.
JAKE: What's in it?
DOUG: Paperwork. You want to read it, go ahead. You'll fall asleep standing up.
@ 20:40 A cold-storage loading dock on the waterfront, south of the ballpark. Gulls. Diesel. A side door with no handle on the outside.
DOUG*: Wait in the car. Anybody comes out that side door, tap the horn twice.
> Doug walks round the building. The side door opens. A man in a white coat and a hairnet steps out and lights a cigarette. The player taps the horn twice. The man looks straight at the car and goes back inside. A dock worker on a forklift films it, laughing.
DOUG: (getting back in) Perfect. That's perfect.
JAKE: What did I just do?
DOUG: You honked. Very well.
@ 21:10 A one-way street off Polk. Doug pulls to the kerb and gets out.
DOUG*: Scoot over. Pull it around the block for me. Relax, you're with me.
> The player drives an unmarked police car for one block. A woman walking a dog films the hotel guy at the wheel of a cop car.
DOUG*: Look at you. Ten and two. You play driving games?
JAKE*: I play everything.
DOUG*: It shows.
`);

// (C3.2, the owner's dead air: the two drives between the favours, talked through)
scene('M03.todock', { title: 'Mostly', clock: '20:26', light: 'night', where: 'doug-car', kind: 'ride' }, `
> Doug drives south along the water. Jake has the envelope's weight still in his hands.
DOUG: What do you even do in it, drive around?
JAKE: Mostly.
DOUG: Huh. Get paid for that, I'd be a millionaire.
~ 3.5
JAKE: You'd hate it. It's mostly waiting for a door to open.
DOUG: Kid. That's the whole job.
~ 5
JAKE: What's at the waterfront?
DOUG: A door. You'll see.
// (C3.3, the dead air: the waterfront drive talked through to the dock; the door is the favour waiting for them)
`);

// (C3.3, the owner's dead air: the drive from the noodle counter to Hyde Street, talked through)
scene('M03.tohyde', { title: 'Like rent', clock: '20:18', light: 'night', where: 'doug-car', kind: 'ride' }, `
> Up the hill from the noodle counter. Hoang's "never" is still in the car with them.
JAKE: He said never. Twice.
DOUG: Hoang says never every Thursday. It's a ritual.
JAKE: Like a save point.
DOUG: Like rent.
~ 4
JAKE/hushed: I'm going to stop asking questions.
DOUG: Good. You learn fast.
// Doug's menace in four words; Jake hears it and lets it go.
`);


// (C3.4, the dead air: the drive to the station before the line-up)

scene('M03.lineup', { title: 'Not him', clock: '21:30', light: 'night', where: 'station', kind: 'street' }, `
> Behind the district station, in the lot by the bins. A patrol officer is holding Teo, nineteen, a bike courier in the wrong color jacket, his helmet still on, his bag cut open on the hood of the cruiser.
DOUG*: Take your time. That him?
JAKE*: No.
DOUG*: You saw the man for four seconds, with a gun in the room.
JAKE*: I saw him fine. This kid is half his size.
DOUG*: Stress does funny things to memory, Jake. Look again.
// The first test. Doug wants to see whether Jake will say yes to make it stop. The player should feel how easy yes would be.
JAKE*: I can look all day. It's not him.
DOUG*: You're sure. You'd say it under oath, in front of his mother.
JAKE*: I'd say it in front of yours.
~ 1.0
> A beat. Doug laughs first.
DOUG*: Cut him loose.
> The officer cuts the plastic cuffs. Teo doesn't look at either of them. He picks up his bag and walks, fast, not running.
JAKE*: So where's the real one?
DOUG*: That's why you're still useful.
// The line is a joke. Play it as a joke, and let it sit half a second too long.
~ 0.6
`);

// ── Mission 04 ──
scene('M04.lunch', { title: 'A friend of the city', clock: '22:00', light: 'night', where: 'fidi-restaurant', kind: 'street' }, `
DOUG*: You eat dinner? I want you to meet a friend of the city.
> A waterfront restaurant in the Financial District: white tablecloths, the Bay Bridge out the window like a sentence that won't end, a sea lion barking somewhere below. Nolan Price is already at the table: navy suit, no tie, the tan of a man who sails on weekdays. He stands to shake hands. He already knows who Jake is.
PRICE*: Mega Corp. I read your last shareholder letter. You wrote that trust is infrastructure. I've been stealing that line for a month.
JAKE*: Keep it. I stole it from someone smarter.
PRICE*: That's this city in one sentence. (to Doug) The famous Hotel Guy, at my table. Where did you find him?
DOUG*: Produce aisle.
> Price talks about neighborhood security, redevelopment and decisive leadership. He orders for the table without asking. Jake notices that he speaks to Doug like a partner, not like a citizen to a police officer.
PRICE: People want to feel safe walking to their car. That's all. That's the whole platform. And if a few of us have to pay for that feeling up front...
DOUG: Somebody always pays up front, Nolan.
PRICE: (lifting his glass) To the people up front.
// Price never finishes a threat. He doesn't need to: Doug finishes them for him.
PRICE*: Terrible, what happened to that grocer. Did he say anything to you, before the ambulance?
JAKE*: Something about records. That they came back for the records.
> Price's smile holds a half second late.
DOUG*: The man was in shock. Last week a guy with a gunshot told me he was the mayor. Nolan, tell him about the bridge lights.
PRICE/warm: The bridge lights. Twenty-five thousand of them, and every one of them dark at midnight, because somebody upstairs thinks midnight is when people stop looking. I'm going to change that.
JAKE: You're going to keep the bridge on all night?
PRICE: I'm going to keep everything on all night. That's what a safer city is, Jake. Nobody ever has to be in the dark. Unless...
> He picks up his glass instead of finishing.
`);

// (C3.3, the owner's dead air: the drive from lunch to SoMa, talked through)
scene('M04.tosoma', { title: 'A rental', clock: '22:40', light: 'night', where: 'doug-car', kind: 'ride' }, `
> Doug drives with one wrist. Dinner's check is still folded in his shirt pocket.
JAKE: Your friend picked up the check before it came.
DOUG: He likes to be owed.
~ 2.5
JAKE: Does he own you?
DOUG: Nobody owns me, kid. I'm a rental.
`);

scene('M04.call', { title: 'Stolen property', clock: '22:46', light: 'night', where: 'soma-building', kind: 'street' }, `
> After dinner Doug's radio murmurs. Stolen property at a commercial building in SoMa. As they pull up, two men in hi-vis run out of a loading door with a duffel and pile into a white van.
> Doug throws Jake the keys over the roof of the car.
DOUG*: You drive, I'll talk. Stay on the white van. Don't hit anybody who votes.
JAKE: I'm not allowed to...
DOUG/warm: You're allowed. I just allowed it. Go.
`);

scene('M04.chase', { title: 'Left, left, left', clock: '22:48', light: 'night', where: 'doug-car', kind: 'chase' }, `
> The first pursuit, and the player drives it. Doug coaches, laughs and calls the turns. It should be the most fun the player has had so far.
DOUG: Easy. Easy on the brakes, he's not going anywhere, it's Folsom, it's all lights.
DOUG/tease: He's going right. He's going right, watch him!
DOUG*: Left, left, left... there he is! Thirteen years of video games, ladies and gentlemen!
JAKE: I'm going to be sick.
DOUG/warm: Be sick after. Stay on him.
DOUG/warm: Look at that. Look at you. You're smiling. Don't tell your wife.
`);

scene('M04.bag', { title: 'No paperwork', clock: '22:56', light: 'night', where: 'soma-building', kind: 'street' }, `
> The van stops against a bollard under the freeway. The two men are out and gone over a fence before Doug has his door open. Doug doesn't chase them. He walks to the van's back door, takes out a canvas bag of documents, and puts the bag in his own trunk. No report. No radio call.
JAKE*: Aren't you supposed to log that?
DOUG*: You want the paperwork to look perfect, or you want the city to work?
> Jake does not answer.
~ 1.2
DOUG/warm: Come on. I'll buy you a coffee. You earned it.
`);

scene('N2.ritual', { title: 'Night Two', clock: '01:40', light: 'night', where: 'halcyon', kind: 'ritual' }, `
> Jake's hands are still buzzing from the wheel. The lobby. Ocampo looks up from his crossword.
OCAMPO: How long now?
JAKE: A hundred and eighteen hours.
OCAMPO: You look like you drove all of them.
> The elevator. Key card. Room 1412. The countdown: 118:00:00.
> On the hotel television, the late news: a story about the robberies, a call for more public-safety spending. Nolan Price is the featured supporter, in a hard hat, smiling.
ANCHOR: Supporters of the new safety contract say the shooting at a Tenderloin grocery this week is exactly why the city can't wait.
DANA*: (on the phone) You promised you'd leave it to the police.
JAKE*: I spent the whole day with the police.
DANA*: That is not what I meant and you know it. How was it?
JAKE*: I drove in a car chase.
DANA*: You sound happy.
JAKE*: I'm not happy. It was a good chase.
DANA*: Jake. Men like that don't give you things for free.
~ 0.8
JAKE: He bought me a coffee.
DANA: Exactly.
> At the window Jake catches himself grinning at the city, and stops.
// The broken part of the ritual: for the first time he wonders whether the robbery, the lunch and the bag in Doug's trunk are one story.
`);

// ═══ Goonstown Story v2 (C4): the Act I beats (STORY-V2-OUTLINE sections 2 to 4: D1, D2, Jenna's entrance, R1) ═══
// (D1: dispatch is already talking about him; Doug "on scene" ninety seconds too early)
scene('M02.d1', { title: 'On scene', clock: '20:22', light: 'night', where: 'reyes-market', kind: 'street' }, `
> Doug's dash radio, through the open door of his car on Ellis St, before anyone has called anybody.
DISPATCH: Units responding, shots fired, Ellis and Larkin.
DOUG: Four-David. On scene.
// He was on scene ninety seconds too early, and the player hears it.
`);

// (D2: the fake log, typed on the car laptop between favors)
scene('M03.d2', { title: 'On paper', clock: '21:14', light: 'night', where: 'polk-block', kind: 'ride' }, `
> Doug types on the car laptop: PATROL, TENDERLOIN, NO INCIDENTS.
JAKE: That's not what happened.
DOUG/deadpan: It's what happened on paper. Paper's the only place anything happens.
`);

// (Jenna's entrance, at the end of the paper blizzard under the freeway: the game's signature shot)
scene('M04.entrance', { title: 'You missed one', clock: '22:58', light: 'night', where: 'ramp101', kind: 'street' }, `
> The paper is still falling. Low and close: a white stiletto heel steps down onto a wet sheet. A slow crane up through the falling paper: the open white fur coat over black, the gold chains, the sunglasses. She holds up a sheet she has picked out of the air.
MANDI: You missed one, Detective.
DOUG: Ma'am, this is a police matter.
MANDI: Then log it.
> She lowers the sunglasses with one finger and looks at Jake, not Doug, for a long two seconds.
MANDI: Hotel.
> She folds the sheet into her coat and walks to the white sedan. Gone.
JAKE: Who was that?
DOUG/deadpan: Tourist.
JAKE: In a fur coat. In June.
DOUG: It's San Francisco. Everybody's cold.
`);

// (R1, Market Street Smash: the Kastell's debut, Jay driving and Duke loading trays; Jake at the wheel of Doug's car, Doug
// coaching badly on purpose; "lost visual" at the tunnel's mouth with the Kastell right in front of them (D3))
scene('M04.r1', { title: 'Market Street Smash', clock: '23:02', light: 'night', where: 'market', kind: 'chase' }, `
DISPATCH: All units, smash and grab in progress, Market at Fourth. Halden and Vane Jewelers. Black SUV.
DOUG: Oh, come on. Before midnight?
DOUG: Easy. Don't tailgate him, it's rude.
JAKE/urgent: He's going the wrong way!
DOUG: So let him. Give him the lane, Jake. Give him the whole lane.
DOUG: Signal. You didn't signal.
DOUG: Brake. No. Gas. Brake.
DOUG: Four-David. Lost visual.
JAKE: He's right there, Doug.
DOUG/warm: Tunnel eats the radio. Happens all the time.
`);

scene('M01.alley', { title: 'Casting', clock: '18:30', light: 'night', where: 'halcyon', kind: 'cut', room: 'alley', note: 'the Mayor cut: the cold open, the night before' }, `
> The night before. A back alley off Polk, rain just stopped, hot pink neon down one wall and teal down the other. The black Kastell, engine ticking. The Mayor sits on its hood like a throne: pink knit mask, black visor, diamonds in his teeth. Doug by the fire escape, collar up, Kessler in the dark behind him. Gary Plum from Parking, a lanyard, a very small umbrella.
GARY/hesitant: I was told there'd be a conference room.
MAYOR/warm: You're standing in it. Mind the puddle, Gary. The puddle has a lawyer.
DOUG: It's three in the morning. Who are we burying?
MAYOR: Burying! Burying is for people with no imagination, Detective. Tonight, baby, we are casting.
> He turns his phone round. The post: thirteen years, do not disturb.
MAYOR/hushed: Four million people. Look at that face. Never hurt a soul. Never even parked wrong.
DOUG: He's a guy in a hotel.
MAYOR/tease: He's a guy in a hotel that four million people would recognize at a robbery.
GARY/hesitant: Did he do something?
MAYOR/warm: He will. Tomorrow. You close every street in town, Gary, till there's only one way left for that man to drive.
// P1: the road closure in Jake's ride is Gary's.
> From inside the Kastell's trunk, two knocks. The Mayor knocks back twice without looking.
GARY/scared: Is there somebody in the trunk?
MAYOR/deadpan: Carpool.
DOUG: And where do I come in?
MAYOR: You're his best friend! He carries your box, he holds your envelope, he drives your car. And every phone in this city does the rest.
KESSLER: Three. Two.
MAYOR: Two what? He does this all night. Two WHAT? Get your guy a number, Detective.
DOUG: And when you're done with him?
MAYOR/warm: Then we kill him. Big finish. I want a parade. Chat decides, the Mayor builds. Somebody write that down.
> Gary has been writing. Out of twenty years' habit he tears it off and tucks it under the Kastell's wiper.
MAYOR/hushed: Gary. Did you just ticket my car?
GARY/scared: It's a red zone.
~ 1.0
MAYOR/shout: I LOVE this guy!
`);

scene('M02.flip', { title: 'Wrong way round', clock: '20:41', light: 'night', where: 'doug-car', kind: 'chase', note: 'the Mayor cut: the getaway car turns round, and it brought a friend' }, `
JAKE/urgent: He stopped. Why did he stop? Why is he turning around?
DOUG: Huh. He's supposed to run.
KESSLER: Three. Two.
JAKE/shout: He's coming at us! There's two of them! Doug, there are TWO of them!
DOUG: Easy. Breathe. Is the wife home tonight?
JAKE/scared: They're shooting at a POLICE CAR!
DOUG/warm: That's just how they say hello. Which house is yours?
JAKE/urgent: Guerrero! By the park! Why does that matter?
DOUG: Because that's where we lose them. Four-David. Lost visual.
JAKE: They're right behind us.
DOUG/warm: Then I'll bring coffee. Tomorrow. You earned it.
~ 0.6
JAKE/hushed: My avocados are everywhere.
`);

scene('N1.zoom', { title: 'Goon Zoom: the pilot', clock: '23:30', light: 'night', where: 'halcyon', kind: 'vcall', note: 'the Mayor cut: the first Goon Zoom' }, `
> GOON ZOOM. Town hall, recurring. The same gallery as Jake's work call, in hell. The Mayor in pink neon. Duke an inch from the lens. Jay at the wheel. Gary sideways. Doug on his dash, late. A tile called FIFTH FLOOR that shows a ceiling fan.
MAYOR/shout: GOONSTOWN! Who saw my boy press a DISH TOWEL on a bullet hole?
DUKE/warm: He kept the avocado, boss. The whole robbery. He never let go of the avocado.
MAYOR/warm: That is a STAR. He's polling ninety-one. Nobody shoot him in the face.
JAY/deadpan: I'm merging.
GARY/hesitant: I closed forty-one streets. People are very upset. There's a wedding on Grant that can't get out.
MAYOR/hushed: Now. The grocer. Who shot my grocer? Nobody asked for shot.
DOUG/hushed: Ray got nervous. It's being managed.
MAYOR/tease: Then walk your dog, Detective, before I get a smaller one.
// P5: Mercer is marked.
DOUG/hushed: He's waving at me. The hotel guy. He's at the window, waving at my car.
MAYOR/warm: Wave BACK! Oh, I love him. Poll's closed, babies. Frame him. Good night, Goonstown!
DUKE: How do I leave? Boss? Which one is leave?
`);

scene('M03.dockrun', { title: 'Wrong door', clock: '20:40', light: 'night', where: 'cold-storage', kind: 'chase', note: 'the Mayor cut: the horn lets the wrong men out; hunted along the bay' }, `
> The horn is still ringing off the water when the dock's roll-up door goes up and headlights come on inside it. All of them.
JAKE: Doug. The whole building just turned its lights on.
DOUG: Did you tap it twice, or did you tap it twice and a bit?
JAKE/scared: There may have been a bit!
DUKE/shout: CHAMP! You rang?
JAKE/shout: It's the seed man! Why does the seed man know me?
DOUG: You're famous. Drive nicer than that and they'll get bored.
MAYOR/shout: Hotel Guy! You signaled! In a CHASE! I could kiss you!
JAKE/urgent: Who is THAT? There's a man on a loudspeaker in a pink mask!
DOUG: I don't see anybody.
JAKE/shout: He's HANGING OUT OF THE CAR, Doug!
MAYOR/warm: Left is lovely this time of night! Take the left, baby!
JAKE/urgent: Do I take the left?
DOUG: Never take the left.
`);

scene('M03.dockflip', { title: 'Now you chase them', clock: '20:52', light: 'night', where: 'emb_bryant', kind: 'chase', note: 'the Mayor cut: the flip: they run, Jake hunts' }, `
JAKE: They're turning off. They're running. Why are they running from us?
DOUG/warm: Look at your face. You want to go get them, don't you.
JAKE: No. Yes. A little bit.
DOUG/tease: Thirteen years of video games. Go on.
DUKE/shout: He's chasing US! Jay! The champ is chasing US! This is the best day of my life!
JAY/deadpan: Stop cheering for him.
JAKE/shout: I've got him! I've got him, I've got him, I do NOT have him!
DOUG: That's the job.
`);

scene('N2.zoom', { title: 'Goon Zoom: ratings', clock: '01:30', light: 'night', where: 'halcyon', kind: 'vcall', note: 'the Mayor cut: Gary booted the getaway car' }, `
> GOON ZOOM. Duke with an ice pack. Price in a very good chair. Gary sideways, pale. The ceiling fan.
MAYOR/warm: Two chases, one jewelry store, and he SIGNALED. Every turn! I wept! I wept in my visor!
GARY/hesitant: About the jewelry store. There was a car outside it, very badly parked. I booted it.
JAY: Which car.
GARY/scared: Black. Boxy.
JAY/deadpan: That was the getaway car, Gary.
MAYOR/hushed: Gary booted the getaway car.
DUKE/warm: I ran nine blocks in a vest, boss. I saw a raccoon.
THE VOICE: The front page was the plan. My shoes are on the front page.
MAYOR/tease: Fifth Floor, sweetheart, your camera's on your ceiling again. Nobody say whose ceiling.
PRICE: And when, exactly, do we stop being his friend? Because at some point this man will have to be...
> Price freezes with his mouth open.
MAYOR/deadpan: Frozen. He does that at dinner too. All right, babies, act two. We are going to need the wife.
`);
