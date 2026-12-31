/* English. A paragraph is a string or { if: condition, t: 'text' }.
   *italics*   [[key|word]] – a word explained in terms   {band} – the group's name */
export default {
  chapters: {
    A1: { title: 'The Wick', when: 'October 1993' },
    B1: { title: 'Flour', when: 'November 1993' },
    A2: { title: 'Three hundred copies', when: 'February 1994' },
    B2: { title: 'Four', when: 'Spring 1994' },
    A3: { title: 'All over town', when: 'Summer and autumn 1994' },
    B3: { title: 'Small print', when: 'November and December 1994' },
    A4: { title: 'The night before', when: '27 February 1995' },
    B4: { title: 'Ninth floor', when: '28 February 1995' },
  },

  terms: {
    dat: { name: 'DAT', text: 'A small digital tape. In the nineties DJs record their sets on it, and studios their finished mixes.' },
    whitelabel: { name: 'White label', text: 'A record with nothing printed on it. A short run is pressed and handed to DJs before there is a name, a sleeve or a contract.' },
    dubplate: { name: 'Dubplate', text: 'A one-off acetate, cut for a single DJ. It survives a few dozen plays, then wears away.' },
    pirate: { name: 'Pirate radio', text: 'An unlicensed station with its aerial on the roof of a tower block. This is how jungle reaches the whole of London.' },
    sampler: { name: 'Sampler', text: 'A machine that records a scrap of sound and plays it back at any pitch. Its memory lasts seconds, not minutes.' },
    ar: { name: 'A&R', text: 'Artists and repertoire: the person at a label who finds musicians and decides who gets a contract.' },
    publishing: { name: 'Publishing', text: 'The money for writing a song, separate from the money for recording it. Signed separately, and best read slowly.' },
    amen: { name: 'Break', text: 'A few bars where the drums are left alone. Chopped up and sped up, they become the backbone of jungle.' },
  },

  scenes: {
    wick: {
      title: 'Twelve minutes past five',
      text: [
        'An old match factory in Hackney Wick. You’re Danny Pell, you’re twenty-two, and they’ve given you the slot nobody wants: four till six, when people are only dancing with their shoulders.',
        'Steam runs down the brick. The red light on the [[dat|DAT]] is on, recording your set. You put on a record you love instead of a record that works, and that’s when you hear it. In your headphones, under the bass, there’s a voice.',
        'Somebody has left the MC’s mic open. By the left-hand stack stands a girl in an enormous wool jumper, eyes shut, singing into the empty space between two chords. She has no idea you can hear her. It isn’t English. It’s better than anything in your record box.',
      ],
      choices: {
        stop: 'This time, stop the tape first. Then listen',
        duck: 'Ease the record right down and let her sing alone',
        mix: 'Bring a beat in under her voice before she stops',
      },
    },
    wick_open: {
      title: 'No drums',
      text: [
        'You bring the fader down a millimetre at a time. The bass goes, then the cymbals, until all that’s left in the room is two hundred people and one voice.',
        'Nobody shouts. A lad with a whistle round his neck lets it drop out of his mouth. The girl feels the quiet, opens her eyes and finds everyone turned towards her. Instead of stopping she looks over at the booth, straight at you, and sings the line through to its end.',
        'Then she laughs with a hand over her mouth, and you drop the next record a full second late. Your first mistake of the night. The only one you’ll remember.',
      ],
    },
    wick_mix: {
      title: 'Two records, one voice',
      text: [
        'You’ve got eight bars, maybe. Her voice hangs over a record that’s running out, and the next one is already turning under the needle, a touch faster than it should be.',
        'Take hold of the pitch fader. When the two beats sit on top of each other you’ll feel it before you hear it.',
      ],
      win: 'The beat slides in under her voice like a stair under a foot. The room breathes out. The girl opens her eyes, finds you behind the decks and keeps singing, on purpose now, to you now.',
      lose: 'The two beats trip over each other and for a moment it sounds like someone dropping a drawer of cutlery. She opens her eyes, finds you behind the decks and cracks up. Then she taps the count on her jumper with one finger until you’ve fixed it.',
    },
    wick_out: {
      title: 'Tea with far too much sugar',
      text: [
        'Outside it’s grey and cold, and a woman is selling tea from the back of an estate car. The girl in the jumper is ahead of you in the queue.',
        '‘You slowed my song down,’ she says. ‘My mother sang it faster, so we’d fall asleep sooner.’',
        'Her name is Sunna. She’s from Ísafjörður, a town in the Westfjords where the sun doesn’t clear the mountain from the end of November to the end of January. She was born on the day it came back. Hence the name. She’s been in London six weeks, washing trays in a bakery in Whitechapel.',
        { if: { notFlag: 'honest' }, t: 'In your rucksack the tape has stopped. There are forty seconds of her voice on it, clean, almost no noise. She doesn’t know.' },
        { if: { flag: 'no_tape' }, t: 'There’s nothing on the tape after twelve minutes past five. What you heard was heard by the two of you, and by two hundred strangers who’ll have forgotten it by lunchtime.' },
      ],
      choices: {
        tell: '‘I recorded you. Not on purpose. Do you want to hear it?’',
        hide: 'Say nothing about the tape. Not yet',
        number: 'Hand her a blank record label and a biro for her phone number',
      },
    },

    bakery: {
      title: 'Four in the morning, the radio',
      text: [
        'You’re Sunna, and your hands smell of yeast even in your dreams. The night shift runs from ten till six. Loaves, beigels for the cab drivers, more loaves.',
        'The radio by the oven is held together with wire and picks up whatever it likes. Tonight it likes a [[pirate|pirate station]]. The rhythm is fast as rain on a tin roof, then the presenter cuts across it.',
        '‘Next one’s for the girl with flour on her sleeves,’ says Danny Pell from some rooftop in East London. ‘It’s the eighteenth floor. Lift’s broken. Door’s open.’',
        'Your workmate Rita doesn’t look up from the dough.',
        '‘If you’re not going,’ she says, ‘I am.’',
      ],
      choices: {
        go: 'Take off your apron and head for the tower',
        wait: 'Finish your shift. Anyone who wants you knows where you are',
      },
    },
    tower: {
      title: 'Eighteen floors',
      text: [
        'At the twelfth you stop counting. On the eighteenth there’s a room with mattresses on the walls, two turntables on an ironing board, and a cable that goes out of the window and up to the aerial.',
        'Danny lifts one side of his headphones and forgets about it. He doesn’t say anything clever. He says:',
        '‘You’ve got flour on your forehead too.’',
        'Then he hands you the mic. The city below is orange all the way to the horizon, and somewhere in it maybe three thousand people are listening, or maybe three. He plays you four notes on the keyboard and waits.',
      ],
      win: 'You give him the melody back, then step over it and keep going. The station’s phone, which normally only rings for requests, rings eleven times in two minutes. They all ask the same thing: who is she?',
      lose: 'One note gets away and lands somewhere in the estate. You laugh on air, in Icelandic, and the laugh is what stays with people. The phone rings. ‘Put the girl who laughs back on.’',
    },
    bakery_dawn: {
      title: 'Two teas and a canal',
      text: [
        'At ten to six he’s waiting on the pavement opposite with a tea in each hand. You can tell he ran down eighteen floors. You can tell he won’t admit it.',
        'You walk along the canal, in no hurry. He talks about records the way your father talks about the weather: gravely, with the kind of detail that people’s lives depend on. You tell him Icelandic has a word for the light that snow gives back at night.',
        '‘And for that?’ he asks, pointing at the street lamp, orange in the fog.',
        'There isn’t one. You decide to invent it, but by the end of the walk neither of you has come up with anything better than saying nothing.',
      ],
    },
    nightbus: {
      title: 'Top deck, right at the front',
      text: [
        'By Christmas you have a favourite place: the night bus, upstairs, the two front seats where it looks as if you’re the one driving. One earphone each. London comes at you in red and green smears.',
        { if: { flag: 'on_air' }, t: 'At one stop two strangers are humming the tune you sang from the eighteenth floor. Danny squeezes your hand so hard it hurts.' },
        'Somewhere past Lea Bridge he turns to tell you something about the bassline and you kiss him in the middle of the sentence. The earphone falls out. The drums go on ticking by themselves in your lap.',
        'Then comes the part that isn’t for a bus. In your bag, between the pages of your lyrics book, there’s a ticket home. Open date, good until the end of February 1995. Your father bought it and said only: ‘For when it passes.’',
      ],
      choices: {
        ticket_tell: 'Show him the ticket',
        ticket_hide: 'Close the bag. Don’t spoil the evening',
      },
    },

    flat: {
      title: 'Above the launderette',
      text: [
        'Danny, your room in Leyton is over a launderette and the spin dryers drone in A flat. You’ve learned to write in that key, otherwise the whole building sounds out of tune.',
        'You own one [[sampler|sampler]] with fourteen seconds of memory, a drum machine with a missing knob, and blankets on the walls. Sunna sits on the floor in her socks, singing into a mic stuffed inside one of her boots, because that way it ‘sounds like being in a boat’.',
        'At three in the morning you have eight bars you’re not sick of. That has never happened. Everything else has made you sick by four.',
        'Her voice and the [[amen|break]] are pulling in different directions. What do you build the track around?',
      ],
      choices: {
        voice: 'Her voice. Everything else keeps quiet',
        break: 'The break. Nobody should be able to stand still',
        own: 'Play her the track you made yourself in the studio',
      },
      locked: { own: 'Save a track in the studio first' },
    },
    cutting: {
      title: 'The man with the loupe',
      text: [
        'The cutting room is in a Soho basement and smells of hot lacquer. The engineer’s name is Len, he’s sixty, he only works nights, and he has cut [[dubplate|dubplates]] for everyone who ever crossed London with a box of records and an idea.',
        'Len listens to the track once, all the way through, with his eyes shut. Then he puts on the loupe.',
        { if: { flag: 'secret_tape' }, t: 'It’s the recording from the Wick. The forty seconds. You spent three weeks trying to swap them for something else and couldn’t, because nothing else breathes like that. You told Sunna you were ‘still thinking about it’.' },
        { if: { flag: 'honest' }, t: 'It’s the track with her voice on it. She knows it by heart, down to the last breath.' },
        '‘Three hundred, [[whitelabel|white label]],’ says Len, uncapping his marker. ‘Who’s the singer?’',
      ],
      choices: {
        call: '‘Give me five minutes.’ Go out and ring her',
        unknown: '‘Put: unknown.’',
        name: '‘Sunna. Two n’s.’',
        blank: '‘Leave it blank. She wants people to ask.’',
      },
    },
    phonebox: {
      title: 'Twenty pence',
      text: [
        'The phone box smells the way they all do. You put the coin in and tell her everything at once: the tape, October, the forty seconds, the three weeks.',
        'The silence costs five pence. Then another five.',
        '‘Do you know what I was singing?’ she asks. ‘I was singing to my brother. I missed him. It wasn’t for anyone else.’',
        'You lean your forehead on the glass. In the bakery you can hear somebody drop a tray.',
        '‘Next time you steal from me,’ Sunna says at last, ‘do it in front of me. Tell them my name. Two n’s.’',
      ],
    },
    moss: {
      title: 'A complaint',
      text: [
        'You work in the basement of a record shop on Berwick Street. The white label has been on the wall since Tuesday, and by Thursday there are nine left.',
        'On Thursday a man the height of the doorway comes down the stairs with a bass on his back and your record in his hand.',
        '‘I want to return this,’ he says. ‘It’s faulty. The bass is asleep.’',
        'His name is Marlon Reid and everyone calls him Moss. His uncle builds sound-system speakers in Brixton and Moss grew up inside them, literally: as a baby he slept in one. He unslings the bass, plugs into the shop amp and plays four notes underneath your track. Just four.',
        'Upstairs, the man on the till stops serving so he can listen.',
      ],
      choices: {
        in: 'Give him his money back and ask him to join a band that doesn’t exist yet',
        jam: '‘Thursday, eight o’clock. Bring the fifth note.’',
      },
    },

    priya: {
      title: 'The power goes',
      text: [
        'Sunna, the party’s in a squat in Brixton: three floors, one socket. Moss has brought you ‘to meet someone’. Just as Danny drops the needle a fuse blows and everything goes black.',
        'A hundred people sigh in the dark. In the corner a small blue flame comes on. A girl with cropped hair has a soldering iron in one hand and the insides of a synthesiser in the other.',
        '‘Car battery,’ she says without looking up. ‘Anyone’s. And someone hold a light.’',
        'This is Priya Raman. She studies electronics because her parents don’t think the piano is a job. She mends other people’s synths and gives them back with one more sound than they had before.',
      ],
      choices: {
        sing: 'It’s dark and they’re waiting. Sing while she works',
        torch: 'Crouch down beside her and hold the torch',
      },
    },
    priya_sing: {
      title: 'A hundred people in the dark',
      text: [
        'No mic, no echo, nothing. You close your eyes, though it makes no difference.',
        'From the corner Priya presses a key on the dying synth. Its battery has a few notes left in it. She hands them to you one at a time.',
      ],
      win: 'You catch them and give them back warmer. When the lights come on nobody claps at first, because nobody wants it to be over. ‘Right,’ says Priya, blowing on the soldering iron. ‘Where do you rehearse?’',
      lose: 'Halfway through, the battery dies and leaves your note hanging on its own. Someone at the back finishes it in a gravelly bass. Moss. Then the whole floor is singing, terribly, happily. ‘Right,’ says Priya when the lights come on. ‘Where do you rehearse?’',
    },
    arch: {
      title: 'The arch',
      text: [
        'You rehearse in a railway arch in Bermondsey. Every eleven minutes a train goes over and everybody stops, without discussing it, then picks up from the same bar.',
        'Moss has brought two of his uncle’s speakers. Priya has brought a keyboard she built herself, with two knobs that do something she doesn’t understand yet. Danny has the record box. You have the notebook.',
        'On the first night you write three songs. On the third one Priya takes off her headphones.',
        '‘Before we all fall in love with each other,’ she says, ‘how are we splitting the [[publishing|publishing]]?’',
        'The train goes over. You’ve got forty seconds to come up with an answer. And a name.',
      ],
      input: 'What’s the band called?',
      choices: {
        equal: 'Four ways. Everything, always, four ways',
        later: '‘We’ll sort it out later. Let’s play.’',
      },
    },
    first_gig: {
      title: 'Ninety people in a basement',
      text: [
        'The club in Camden is under a pub, with a ceiling so low that Moss plays with his head bowed. The poster says {band} in felt-tip. It’s spelled correctly, which Danny takes as a sign.',
        'Ninety people. You counted them because you were scared. Danny drops the first bar, Moss’s bass goes into the floor and comes up through people’s knees, Priya turns one of those two knobs and the ceiling opens.',
        'By the third song you’ve stopped counting. You reach the part you sing without words, where everything depends on which way you’re looking.',
      ],
      choices: {
        danny: 'Turn to Danny and sing to him',
        crowd: 'Step forward and sing to them',
        back: 'Step back and give Moss and Priya the light',
      },
    },
    reveal: {
      title: 'Unknown',
      text: [
        'After the gig somebody puts a record on in the bar and the whole basement yells. They know it from the first second. So do you.',
        'It’s you. From that morning at the Wick. Your mother’s song, slowed down, cut up, with drums under it. Ninety people are singing it without knowing the words, because the words are in Icelandic.',
        'The DJ holds the record up to show it off. White label. In black marker: *unknown*.',
        '‘Everyone’s been playing it for months,’ shouts the girl next to you. ‘No one knows who she is!’',
        'Danny is watching you from across the room. You can see from his face that he knows you can hear it.',
      ],
      choices: {
        now: 'Grab him by the sleeve. Upstairs, the roof, now',
        silent: 'Smile at him. Let him tell you himself. Wait',
      },
    },
    roof: {
      title: 'Among the chimneys',
      text: [
        'The roof of the pub, beer crates, a moon like a bleach stain.',
        '‘I was going to tell you,’ he says.',
        '‘When?’',
        'He hasn’t got an answer, and at least he doesn’t make one up. He tells you about the cutting room, the marker, how Len asked who the singer was and how ‘unknown’ came out more easily than the truth. He doesn’t use the record being good as an excuse. That’s what makes you angriest, because the record is good.',
        '‘It was for my brother,’ you say. ‘It was the one thing I had here that wasn’t for sale.’',
        'Downstairs the bass goes on. You can feel your own voice in the roof tiles under your feet.',
      ],
      choices: {
        names: '‘From today our names go on everything. Everything, Danny.’',
        walk: 'Go down the stairs alone and walk home',
      },
    },

    summer: {
      title: 'Eighteen gigs, one van',
      text: [
        'Danny, the summer goes past the windscreen of a white van: Camden, Brixton, Hackney, Luton, Brighton, Camden again. {band} posters at bus stops. Strangers with your record under their arm.',
        'Priya sleeps on top of the flight cases. Moss drives and has a view on every roundabout. Sunna writes on the back of the road map, and whenever you get lost you have to ask her to read you the song to find the way.',
        { if: { flag: 'she_knows' }, t: 'Sometimes she looks at you as if she’s waiting for you to say something. You ask what’s wrong. ‘Nothing,’ she says. ‘You?’' },
        { if: { flag: 'cold' }, t: 'Since the roof she talks to you about music and about soundcheck times. About anything else, not really.' },
        'In August there’s an article. Half a page in the music weekly, a photo of her alone. The headline: ‘The voice and the three shadows’.',
      ],
      choices: {
        fridge: 'Stick it on the fridge. Half a page is half a page',
        four: 'Cross out ‘shadows’ and write the four names on top',
        hers: 'Give it to Sunna and ask what she makes of it',
      },
    },
    letter: {
      title: 'A letter from Manchester',
      text: [
        'At a petrol station outside Luton you’re looking for the map, and an envelope falls out of the glove box. It’s been opened and read more than once: the paper has gone soft along the folds.',
        'The University of Manchester is pleased to offer Miss Raman a place. A full grant, and a laboratory with a synthesiser the size of a wardrobe. Please reply by Friday. Friday was three weeks ago.',
        'Through the windscreen you can see Priya in the queue for tea. She’s explaining to the man on the till why his fridge is humming.',
      ],
      choices: {
        ask: 'Give her the letter and ask',
        hide: 'Put it back in the glove box. If she wants to say, she’ll say',
      },
    },
    field: {
      title: 'A field in Essex',
      text: [
        'A free party in the open air, two thousand people and one generator. The new law hasn’t been passed yet, but the police are practising. At two o’clock the blue lights pull up on the road, go off, and stay there.',
        'A sergeant walks over to the decks. He isn’t rude, just tired.',
        '‘You’ve got fifteen minutes to switch it off,’ he says. ‘After that we’ll do it, and we’ll take everything with a cable on it.’',
        'Behind you are Moss’s uncle’s speakers. In front of you two thousand people are chanting. Priya is already coiling cables. Sunna is watching you.',
      ],
      choices: {
        play: 'Fifteen minutes is a whole set. Play',
        home: 'Stop the music and walk everyone out calmly in the dark',
      },
    },
    field_play: {
      title: 'Fifteen minutes',
      text: [
        'The generator coughs and both decks are drifting. The speed moves on its own. Two thousand people have their hands up, waiting for you to let go.',
        'One mix. Catch it and they’ll be telling the story for years.',
      ],
      win: 'It’s in. The field jumps like one person, and even the sergeant drums two fingers on his belt. In the fourteenth minute you stop it yourself, hands in the air. Tomorrow the whole city will swear it was there.',
      lose: 'The mix falls apart, the generator dies, and in the silence there’s nothing but voices. You load the van by headlight. One of the speakers never works again. Moss doesn’t say anything, which is worse.',
    },
    debt: {
      title: 'Two thousand pounds',
      text: [
        'October, the arch, the ceiling dripping into a bucket, nearly in time. Moss waits for the other two to go out for chips.',
        '‘The van,’ he says. ‘It wasn’t my cousin’s. I borrowed off Carver.’',
        'Carver runs half the doormen at half the clubs south of the river. Two thousand pounds, which has since become three. He’s given Moss until Christmas and asked him, very politely, what his mother’s name is.',
        'Moss is looking at his hands. For the first time he seems small to you.',
        'Your record boxes are against the wall. Eight hundred records, ten years. You know exactly what they’re worth, because you work in the shop.',
      ],
      choices: {
        sell: 'Sell the records. Tomorrow',
        contract: '‘There’s a deal coming, Moss. The deal will cover it.’',
      },
    },
    carver: {
      title: 'The man with the freesias',
      text: [
        'Soundcheck in Kentish Town. A man in a pale raincoat is sitting on the best of Moss’s uncle’s speakers with a bunch of flowers in his lap, waving at Moss to carry on.',
        '‘Carver,’ he says. ‘Don’t get up, son. I like watching people work.’',
        'His voice is as soft as a piano teacher’s. Three thousand by Christmas, you know that already. But he’s been listening to your record in the car and he’s had another thought: three Mondays at his club in Peckham, ten till four, no fee. Each Monday wipes out a thousand.',
        '‘Or you wait for your contract,’ he says, and props the flowers against the bass. ‘Freesias. Does your mother like freesias, Marlon?’',
        'Moss is looking at you.',
      ],
      choices: {
        work: '‘Three Mondays. And Moss will take her the flowers himself.’',
        wait: '‘You’ll get your money when we sign.’',
      },
    },
    frances: {
      title: 'The woman in the coat',
      text: [
        'After the gig in Kentish Town there’s a woman in a grey coat in the dressing room, looking not at you but at the door people leave by.',
        '‘I always listen to what they hum on the way out,’ she says. ‘Tonight it was yours.’',
        'Frances Orde, [[ar|A&R]] at Larkhill. The label has nine floors on the Thames and its records are sold in supermarkets. She’s inviting you to play a private showcase in November. If it goes well, a five-album deal.',
        'She holds out a business card. Just the one. Her eyes go past your shoulder and settle on Sunna.',
      ],
      choices: {
        four: '‘There are four of us. Talk to four of us.’',
        alone: 'Pocket the card and step outside for a word alone',
      },
    },

    showcase: {
      title: 'Red seats',
      text: [
        'An old theatre in Soho, sixty people in red velvet seats. Nobody’s dancing. They all have a glass and a notepad. The hardest crowd is one that’s paid to listen.',
        'You’re Sunna, and your knees remember every one of those eighteen floors. Danny is checking a cable that works for the third time. Moss is wearing a shirt. Priya winks and gives you the first notes.',
        'Don’t look at the notepads. Listen, and give it back.',
      ],
      win: 'Halfway through the second song a man in the front row puts his glass on the floor so he has something to clap with. Frances Orde doesn’t clap. She closes her notepad and smiles at the ceiling.',
      lose: 'Your voice cracks on the highest note. You don’t stop. You sing through the crack, and the other three close in around you without a word. On the way out Frances says, ‘That thing with the crack. Can you do it every night?’',
    },
    dinner: {
      title: 'Table for two',
      text: [
        'Frances invites you to dinner ‘to get to know each other’. The restaurant has a tablecloth on top of the tablecloth. Only when you sit down do you see it’s laid for two.',
        '‘I’ll be honest,’ she says. ‘On the twenty-eighth of February I’ll put a contract for four on the table. I’ll have another one in my bag. For one.’',
        'She speaks calmly, like a doctor. There are plenty of DJs. Even more bassists. Priya will make a wonderful engineer.',
        '‘Danny makes frames, Sunna. Very good frames. But you’re the picture.’',
        'The waiter tops up your water. You notice your hand is on the clasp of your bag, where the ticket is.',
      ],
      choices: {
        refuse: '‘Then you’ve only heard a quarter of the band.’ Stand up',
        time: 'Say you’ll think about it. And tell no one',
        tell: 'Say you’ll think about it. And tell the others tonight',
      },
    },
    call: {
      title: 'International call',
      text: [
        'You ring your brother from the box outside the bakery with a bag of pound coins. Jón picks up on the second ring, which he never does.',
        '‘It’s Dad,’ he says. ‘His heart. He’s alive. He’s sitting in the kitchen saying there’s nothing wrong with him, and he can’t lift the coffee pot.’',
        'They’ve sold the boat. Jón tells you that last, and more quietly than the rest, because he knows which is worse.',
        'The coins drop through the phone one after another. It’s December. At home the sun won’t show for another six weeks. The ticket in your bag only goes one way. To go and come back you’d need a different one.',
      ],
      choices: {
        alone: 'Get the first flight. Leave a note',
        wake: 'Wake Danny. ‘Come with me.’',
        stay: 'Send money and stay. The signing isn’t till February',
      },
    },
    fjord: {
      title: 'No sun',
      text: [
        'The little plane banks between the mountains so low that you can see people in their kitchens. At noon it’s blue, at three it’s dark. The snow gives the light back. There’s a word for that.',
        'Your father is sitting by the window. He’s lost a whole person’s worth of weight. He doesn’t ask when you’re leaving. He nods at the cassette player on the sill.',
        { if: { flag: 'together' }, t: 'Danny is standing on the threshold in someone else’s boots. Your father looks him over the way he looks over the weather, and pours him coffee before he pours his own. Danny will never be paid a higher compliment.' },
        { if: { flag: 'left' }, t: 'The note you left Danny was five words long. On the way here you thought of about two hundred more.' },
        '‘Jón gave me the tape you sent him,’ your father says. ‘I play it every morning. You sing as if nobody’s listening.’',
        'He’s quiet for a long time. The kettle speaks up for him.',
        '‘I’m listening,’ he says.',
      ],
      choices: {
        back: 'Stay until New Year. Then go back for the signing',
        record: 'Take the cassette player to the quay and record the sea under the ice',
      },
    },

    night: {
      title: 'Ten o’clock tomorrow',
      text: [
        'Danny, the arch, eleven at night. You sign at ten tomorrow. Four chairs, four coffees, one forty-six-page contract nobody has read to the end except Priya.',
        'It starts with nothing. Moss asks if anyone’s seen the tape. Priya says, ‘Ask Danny, he collects them.’',
        { if: { flag: 'she_knows' }, t: 'Sunna gets up, opens your record box, takes out the white label and puts it on the table. ‘I’ve been waiting since May,’ she says. ‘When were you going to tell me I’m *unknown*?’' },
        { if: { flag: 'solo_secret' }, t: 'An envelope falls out of her coat. A Larkhill contract, six pages. One name. It isn’t yours.' },
        { if: { flag: 'solo_told' }, t: '‘Can we at least say there are two contracts on the table?’ says Priya. You’ve all known since December. Nobody has said it out loud.' },
        { if: { flag: 'ticket_secret' }, t: 'And the ticket. Open date, good until tomorrow. It’s been in her bag for as long as you’ve known her. The flight’s at five past two.' },
        { if: { flag: 'debt_open' }, t: 'Moss says Carver’s been round to his mum’s. He brought flowers. ‘You said the deal would cover it, Danny. When?’' },
        { if: { flag: 'no_split' }, t: 'Priya turns to page thirty-one. ‘Writer: D. Pell. Those are my chords. All of them. You said we’d sort it out later.’' },
        { if: { flag: 'danny_alone' }, t: '‘And what did you and Frances talk about on your own?’ asks Moss. The card has been in your pocket since October.' },
        'The train goes over. Nobody stops talking.',
      ],
      choices: {
        kettle: 'Put the kettle on. ‘Everybody says one true thing. I’ll go first.’',
        shout: 'Say the worst thing that comes into your head',
        leave: 'Take your jacket and go',
      },
      locked: { kettle: 'The band is too shaken to hear you out' },
    },
    truth: {
      title: 'One true thing each',
      text: [
        'The kettle takes a century to boil. You sit on the floor, because on the floor nobody’s at the head of the table.',
        '‘I’m scared,’ you say, ‘that without the records I’m just a bloke standing next to someone with a voice.’',
        'Moss says he plays so he won’t end up on the door like his dad.',
        { if: { flag: 'asked_priya' }, t: 'Priya says that in Manchester professors would have listened to her, and here people do. And that at the petrol station she lied to you when she said she wasn’t scared.' },
        { if: { flag: 'letter_secret' }, t: 'Priya says she turned down a place in Manchester for the band. You admit you’ve known since August. ‘I know you know,’ she says. ‘You fold letters crooked.’' },
        'Sunna turns her cup round for a long time.',
        '‘I always leave a door open,’ she says. ‘A ticket, a bag, my coat by the exit. It isn’t because of you. I don’t know how people stay.’',
        'At one in the morning Priya reads the contract out loud, all of it, in the voice of a cat from a children’s programme. On page forty-four everyone stops laughing. It says the label can replace any one of you at any time. Except the voice.',
      ],
    },
    row: {
      title: 'The worst thing',
      text: [
        '‘If it wasn’t for my record,’ you hear yourself say, ‘you’d still be washing trays.’',
        'It goes so quiet you can hear the bucket under the leak.',
        'Priya closes the lid of the keyboard. Moss looks at the floor the way people do after a crash. Sunna puts on her coat slowly, one sleeve at a time, and you realise she’s giving you time. That every button is a chance to say something else.',
        '‘If it wasn’t for your record,’ she says from the door, ‘I’d only be unknown to myself.’',
      ],
      choices: {
        run: 'Run after her',
        stay: 'Stay where you are. Let her go',
      },
    },
    walk: {
      title: 'One lit window',
      text: [
        'You follow the river, because at least it knows where it’s going. On the Albert Embankment the Larkhill building is dark except for the ninth floor. The guard says you’re expected, and that should have scared you.',
        'Frances Orde is barefoot, eating noodles out of a box. She looks almost nice.',
        '‘Bands break up, Danny. Producers last.’ She slides a sheet of paper across to you. ‘Your own studio, here, on the fourth floor. A salary. In return you state that the recordings are yours and sign them over to us. It’ll make tomorrow easier for everyone.’',
        'One page. The shortest contract you’ve ever seen. Her pen is heavy and warm, as if someone has only just put it down.',
      ],
      choices: {
        sign: 'Sign. Somebody has to think about tomorrow',
        refuse: 'Put the pen down. ‘They’re not mine to sign. They never were.’',
      },
    },
    bridge: {
      title: 'Waterloo Bridge, just before six',
      text: [
        'You find her halfway across, where the two of you once got off a bus just to look. The river is the colour of old vinyl.',
        { if: { flag: 'true_night' }, t: 'You haven’t slept. The other two are in the arch under one blanket, and Moss is snoring in A flat.' },
        { if: { notFlag: 'true_night' }, t: 'You stand beside her and say nothing until you’ve got your breath back. She doesn’t leave. It’s all you have, and it might be enough.' },
        { if: { flag: 'stolen' }, t: '‘I’m sorry about the record,’ you say. ‘Not that I made it. That I made you no one.’' },
        '‘The day the sun comes back,’ says Sunna, ‘everybody at home drinks coffee and eats pancakes. The sun stays for four minutes. Nobody goes to work.’ She’s looking at the sky over St Paul’s, which is starting to go pale. ‘Here it comes every day and no one looks up.’',
        'You have about four minutes.',
      ],
      choices: {
        free: '‘Sign whatever you want. Even if I’m not in it.’',
        four: '‘Whatever you decide up there, let’s be the four of us.’',
        come: '‘There’s a flight at five past two. I’ve got money for another ticket.’',
      },
      locked: { come: 'You two are too far apart for a sentence like that' },
    },

    signing: {
      title: 'The lift works',
      text: [
        'You’re Sunna. Nine floors and the lift works, which strikes you as suspicious.',
        'The room is all glass. The Thames, the bridges, the trains to Bermondsey that you can’t hear from up here. A long table, four folders, four pens, a jug of water with a slice of lemon floating in it.',
        { if: { flag: 'peace' }, t: 'Inside your coat is the cassette your father pushed into your pocket at the airport. On it, in pencil: ‘I’m listening.’' },
        { if: { flag: 'no_bridge' }, t: 'All night you waited to hear footsteps behind you in the street. There weren’t any.' },
        'Frances Orde gets up to greet you. She glances past you at the door, and you realise she’s counting too.',
      ],
    },
    pen: {
      title: 'Four pens',
      text: [
        'They come. Moss is in the shirt from the theatre. Priya has the contract with forty-three yellow notes sticking out of it. Danny is last, with the white label under his arm, and he sits down next to you, not across from you.',
        { if: { flag: 'named' }, t: 'The label has four names on it now, in his handwriting. Yours is first. Two n’s.' },
        { if: { flag: 'freed' }, t: '‘Whatever you choose,’ he says, only with his lips.' },
        { if: { flag: 'asked_four' }, t: 'Under the table Priya takes your hand and Moss takes hers. It’s silly and it helps.' },
        { if: { flag: 'anywhere' }, t: 'A plane ticket is sticking out of his jacket pocket. Five past two.' },
        '‘Before you sign,’ says Frances, ‘let’s hear why we’re here.’',
        'Someone puts your track on. It’s coming out of expensive speakers, on the ninth floor, above the entire river. When it ends the pen is in your hand. Everyone is looking at it, and Danny is looking at you.',
      ],
      choices: {
        white: 'Put the pen down and the white label on the table: ‘We’ll release it ourselves.’',
        four: 'Pass Frances the yellow notes: ‘Four equals. Or no one.’',
        north: 'Take Danny’s hand. The flight’s in four hours',
        solo: 'Ask for the other contract. The one with one name on it',
        leave: 'Apologise, get up and go to the airport alone',
      },
      locked: {
        white: 'It takes a better sound and a tighter band to make it on your own',
        four: 'Your band or your fame doesn’t weigh enough at this table yet',
        north: 'You and Danny aren’t close enough to leave with nothing else',
      },
    },
    chairs: {
      title: 'Empty chairs',
      text: [
        'Ten o’clock. Ten past. Twenty-five past.',
        'Moss rings from a payphone and says he can’t, he’s sorry, he’ll call you. Priya has sent the contract by courier, neat, with yellow notes and a message: ‘Read page 44. Look after yourself. P.’',
        { if: { flag: 'freed' }, t: 'Danny has left the white label at reception, wrapped in newspaper. There’s a note inside: ‘I meant it. Sign whatever you want.’' },
        { if: { notFlag: 'freed' }, t: 'Nobody knows anything about Danny.' },
        'Frances gathers up three of the folders without a sound. She’s done it before. One is left. Then she opens her bag and takes out another, thinner.',
        '‘Sometimes that’s how you find out who the band is,’ she says.',
        'The lemon turns in the jug all by itself.',
      ],
      choices: {
        solo: 'Pick up the pen',
        wait: 'Wait for them. Until closing time, if you have to',
        leave: 'Get up and head for the airport',
      },
    },
    betrayal: {
      title: 'Already signed',
      text: [
        'All four of you are here. Danny doesn’t sit down.',
        'Priya opens the folder and stops at the second line.',
        '‘It says the rights to the recordings have already been transferred,’ she says slowly. ‘Last night. At one forty.’',
        'Everyone looks at the signature. You know it from a hundred notes on the fridge: a big D, then a line, as if he was in a hurry.',
        '‘We’d have had a studio,’ Danny tells the table. ‘I wanted one thing to be certain.’',
        'Moss walks out without slamming the door. Priya peels off her yellow notes one at a time and puts them in her pocket. You look at the record. White label. Unknown again.',
      ],
      choices: {
        solo: 'Sit down. Sign for the one thing that’s still yours',
        tear: 'Tear up the folder. All four of them',
        leave: 'Kiss him on the forehead and go to the airport',
      },
    },

    end_white: {
      title: 'White label',
      text: [
        'Frances Orde looks at the record, then at the four of you, then at the record again. ‘You’ll regret it,’ she says, and sounds as if she envies you slightly.',
        'In the lift nobody breathes until the ground floor. Then Moss starts laughing and can’t stop till evening.',
        'You stick the labels on the first three hundred by hand, underneath the trains. Each one has four names on it and nothing else. Then a thousand. Then a man from Berlin with an empty van and a full wallet.',
        { if: { flag: 'debt_open' }, t: 'Out of the first money Carver gets his, in an envelope on which Priya has written ‘for the flowers’.' },
        'You never make it into the supermarkets. In 1999 a kid stops Danny on Berwick Street with a first pressing in his hand and says he wants to return it: it’s worn out. He doesn’t really want to return it. He just wants somebody to tell him who she is.',
        'Danny points at you. You’re in the back sticking on labels. The sun is simply there in the window, and this time you look up.',
      ],
    },
    end_four: {
      title: 'Four equals',
      text: [
        'The negotiation takes six hours. Priya leads. Frances goes out to smoke twice, and the third time she comes back with page forty-four torn out.',
        'The album is released in September. {band} is in shop windows, on buses, on a billboard in Vauxhall that Moss takes his mum to see in a taxi. On the sleeve the four of you have your backs turned, watching a train go by.',
        'It isn’t easy. There’s a tour where nobody speaks from Glasgow to Marseille. There’s a year when you and Danny live in hotels and know each other mainly by the handwriting on notes. But every night, at the same point in the set, he brings the fader down a millimetre at a time and you sing alone.',
        'And every night you let go of your last note a full second late. So you can wait for him.',
      ],
    },
    end_north: {
      title: 'Four minutes of sun',
      text: [
        'Nobody stops you. Moss hugs you both at once. Priya puts the keyboard with the two inexplicable knobs in your bag. ‘Write to me when you find out what they do.’',
        'The house is at the end of the road, above the quay. The room where your father kept his nets now has two turntables, a sampler with fourteen seconds of memory and a mic in a boot. Danny is learning to handle a boat and is sick with dignity.',
        'Your records come out when they’re ready. Now and then someone in Tokyo or Bristol finds a cassette with a quay drawn on it and writes a letter. You answer all of them.',
        'On the twenty-fifth of January the whole town stands with cups in its hands, watching the ridge. The sun arrives and stays for four minutes. Danny holds up the microphone to it, as if that could be recorded.',
        '‘I’ve got a word,’ he says. ‘For the street lamp in the fog.’',
        'He tells you. Neither of you ever tells anybody else.',
      ],
    },
    end_solo: {
      title: 'One name',
      text: [
        'The pen writes well. A year later your face is as tall as a bus, because it’s on a bus.',
        'You have everything they promised, down to the last comma. The producers are considerate, the venues are full, there are always flowers in the dressing room and never any flour. You sing as beautifully as ever. The critics write that there’s distance in your voice.',
        'In December 1998 your car stops at the lights on Lea Bridge Road. A night bus pulls up beside it. Upstairs, right at the front, sits a man with one earphone in. The other hangs loose over the seat next to him.',
        'He doesn’t look up. The lights go green.',
        '‘Left, please,’ you tell the driver. There’s nothing on the left. It’s just where the bus is turning.',
      ],
    },
    end_tape: {
      title: 'I’m listening',
      text: [
        'The plane takes off at five past two. London tips onto its side, grey and enormous, and for the first time you see that the river really does make a question mark.',
        'You sing in the church, at the school, at weddings. You teach children to sing as if someone’s listening. It’s a good life and not a consolation prize, though on some nights the red light on the cassette player glows on the sill and you don’t switch it off.',
        'In spring a package arrives. No letter. A cassette with a white label, blank. You play it: eight bars you never get sick of, and then a space. Long, clean, exactly the size of one voice.',
        'You press record.',
        'You send it back by ordinary post. There’s something written on the label now: two n’s.',
      ],
    },
    end_silence: {
      title: 'Run-out groove',
      text: [
        'At the end of every record there’s a stretch with no music on it. The needle just goes round and clicks until somebody gets up to lift it.',
        'At six in the evening the guard turns off the lights on the ninth floor. Priya writes to Manchester to ask if the place is still free. Danny stops playing records till four in the morning, and then just stops.',
        { if: { flag: 'debt_open' }, t: 'Moss sells his bass to pay Carver, and buys it back two years later.' },
        { if: { notFlag: 'debt_open' }, t: 'Moss puts his bass in its case and doesn’t open it for two years.' },
        'You stay in the city, because the ticket runs out at midnight while you’re looking at it. You go back to the bakery. Rita hands you your apron without asking.',
        'One night, around four, the radio by the oven picks something up. A woman singing in Icelandic, slowed down, with drums underneath.',
        '‘D’you know who that is?’ asks the new girl.',
        'You’re up to your elbows in flour.',
        '‘No,’ you say. ‘Unknown.’',
      ],
    },
  },

  /* For the notebook: who knows what */
  secrets: {
    tape: { hid: 'Danny recorded Sunna’s voice at the Wick. She doesn’t know.', twist: 'Sunna knows about the tape. Danny doesn’t know she knows.', out: 'The tape from the Wick is no longer a secret.' },
    ticket: { hid: 'There’s a ticket home in Sunna’s bag. Danny doesn’t know.', out: 'Danny knows about the ticket in Sunna’s bag.' },
    credits: { hid: 'Priya asked how the songs are split. Nobody gave her an answer.', late: 'Priya asked for her name on her own chords.', out: 'The songs are split four ways.' },
    letter: { hid: 'Danny saw the letter from Manchester. Priya doesn’t know he saw it.', out: 'Priya turned Manchester down for the band.' },
    debt: { hid: 'Moss owes Carver money. Sunna and Priya don’t know.', out: 'The whole band knows about the debt to Carver.', paid: 'The debt to Carver is cleared.' },
    card: { hid: 'Danny spoke to Frances alone. He hasn’t told anyone.', out: 'Moss asked what Danny and Frances talked about.' },
    solo: { hid: 'Frances offered Sunna a contract for her alone. The others don’t know.', out: 'The band knows there’s a second contract.', refused: 'Sunna turned down the contract for her alone.' },
  },

  endings: {
    white: 'You released the record yourselves, with four names on the label.',
    four: 'You signed as four equals.',
    north: 'The two of them left London for a quay with four minutes of sun.',
    solo: 'Sunna signed alone. The bus turned left.',
    tape: 'Sunna went home. A cassette is in the post.',
    silence: 'Nobody lifted the needle.',
  },
}
