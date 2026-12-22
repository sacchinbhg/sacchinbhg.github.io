// The crate. Add a record by appending an entry: facts come from the album's
// liner credits and public reporting; `art` names a cover drawing in covers.mjs.
// One featured song per album. Track numbers start at 1.
export const records = [
  {
    id: 'parachutes',
    audio: true,
    highlightSeconds: 34,
    featured: 5,
    title: 'Parachutes',
    artist: 'Coldplay',
    year: 2000,
    label: 'Parlophone',
    rpm: '33⅓',
    art: 'globe',
    artNote: 'After the cover: a yellow globe on black.',
    label_colors: {paper: '#e9b82a', ink: '#1b1405', ring: '#7d5a08'},
    lede: 'A debut recorded across five studios in seven months, and the record that made a £10 globe famous.',
    tracks: [
      ['Don’t Panic', '2:17'], ['Shiver', '4:59'], ['Spies', '5:18'], ['Sparks', '3:47'], ['Yellow', '4:29'],
      ['Trouble', '4:30'], ['Parachutes', '0:46'], ['High Speed', '4:14'], ['We Never Change', '4:09'], ['Everything’s Not Lost', '7:15']
    ],
    facts: [
      ['The cover', 'A yellow globe, shot on a disposable Kodak camera. The globe cost £10 at W H Smith, then went on tour with the band and turned up in the videos for “Shiver” and “Don’t Panic”.'],
      ['Five rooms', 'Recorded between November 1999 and May 2000 at Rockfield in Wales, Parr Street in Liverpool, and Matrix, Wessex and Orinoco in London. Produced with Ken Nelson, mixed in New York.'],
      ['The haul', 'Number one in the UK and certified 9× Platinum there. It won the Brit Award for British Album of the Year in 2001 and the Grammy for Best Alternative Music Album in 2002.'],
      ['For Sara', 'The album is dedicated to Sara Champion, Will Champion’s mother, who died in May 2000, the month the sessions ended.']
    ]
  },
  {
    id: 'another-one',
    audio: true,
    highlightSeconds: 26,
    featured: 3,
    title: 'Another One',
    artist: 'Mac DeMarco',
    year: 2015,
    label: 'Captured Tracks',
    rpm: '33⅓',
    art: 'house',
    artNote: 'Drawn after the closing track, “My House by the Water”.',
    label_colors: {paper: '#8fb7d6', ink: '#14202b', ring: '#e7a6a0'},
    lede: 'Eight love songs in under twenty-four minutes, written in a week in a house by the water in Queens.',
    tracks: [
      ['The Way You’d Love Her', '2:36'], ['Another One', '2:40'], ['No Other Heart', '2:53'], ['Just to Put Me Down', '3:18'],
      ['A Heart Like Hers', '4:01'], ['I’ve Been Waiting for Her', '2:47'], ['Without Me', '2:57'], ['My House by the Water', '2:34']
    ],
    facts: [
      ['Come over', 'At the very end of “My House by the Water”, Mac reads out his home address and invites you round for a cup of coffee. About thirty strangers took him up on it.'],
      ['One week', 'Written in about a week and recorded over the next week and a half, in late March 2015, at his house in Far Rockaway, Queens, between Salad Days tour dates.'],
      ['On wax', 'It sold 13,000 copies in its first week, and 6,000 of them were vinyl. It went to number one on Billboard’s rock, alternative and independent album charts.'],
      ['Love, mostly', 'A mini-LP about love: being in it, losing it, and not wanting it. Mac directed the title track’s video himself.']
    ]
  },
  {
    id: 'midnight-cruisin',
    audio: true,
    highlightSeconds: 31,
    featured: 4,
    title: 'Midnight Cruisin’',
    artist: 'Kingo Hamada',
    year: 1982,
    label: 'Alfa Moon',
    rpm: '33⅓',
    art: 'city',
    artNote: 'After the cover: Tokyo at night, its lights dragged into streaks, a red panel down the right.',
    label_colors: {paper: '#d8322a', ink: '#fff4e6', ring: '#14253f'},
    lede: 'Tokyo after dark in 1982. A city-pop record that found a second life forty years later.',
    tracks: [
      ['抱かれに来た女', '4:29'], ['横顔のタクシー・ドライバー', '4:16'], ['SO, I LOVE YOU', '3:56'], ['街のドルフィン', '3:53'], ['ほのかなイリュージョン', '4:05'],
      ['midnight cruisin’', '4:43'], ['せめてからりと晴れてくれ', '5:40'], ['シャワールームのある風景', '5:12'], ['真夜中のテニスコート', '4:21']
    ],
    facts: [
      ['Second life', 'In 2022 “街のドルフィン” took off on TikTok. Warner Music Japan has pressed the album again and again since: in 2021, on red vinyl in 2022, on clear vinyl in 2024, and as a 45 rpm deluxe double LP in 2025.'],
      ['The room', 'Nobuo Kurata arranged most of the record and played keys. Makoto Matsushita plays guitar on “せめてからりと晴れてくれ”, and Shin Kazuhara’s cornet opens the album.'],
      ['From folk', 'Hamada started out in 1974 as the bassist and singer of the folk group Kraft, years before his city-pop solo records.'],
      ['Two names', 'The 1982 pressing credits him as 浜田金吾. The reissues use the older form of the first character: 濱田金吾.']
    ]
  },
  {
    id: 'jubilee',
    audio: true,
    highlightSeconds: 27,
    featured: 2,
    title: 'Jubilee',
    artist: 'Japanese Breakfast',
    year: 2021,
    label: 'Dead Oceans',
    rpm: '33⅓',
    art: 'persimmon',
    artNote: 'After the cover: persimmons on strings against butter yellow.',
    label_colors: {paper: '#f1d67a', ink: '#3a1d08', ring: '#e46a1f'},
    lede: 'After five years of writing about grief, Michelle Zauner set out to make a record about joy.',
    tracks: [
      ['Paprika', '3:40'], ['Be Sweet', '3:15'], ['Kokomo, IN', '3:38'], ['Slide Tackle', '3:39'], ['Posing in Bondage', '4:05'],
      ['Sit', '3:07'], ['Savage Good Boy', '2:26'], ['In Hell', '2:38'], ['Tactics', '3:53'], ['Posing for Cars', '6:38']
    ],
    facts: [
      ['About joy', 'Her memoir Crying in H Mart came out about two months earlier. “After spending the last five years writing about grief,” she wanted this album “to be about joy.”'],
      ['Too many tracks', 'The session for “Paprika” held so many tracks that it hit Pro Tools’ limit. The record is full of strings and horns.'],
      ['New hands', 'Zauner took music theory and piano lessons so she could write on piano for the first time. “Be Sweet”, the first song written for it, began years earlier with Jack Tatum of Wild Nothing.'],
      ['The year after', 'It was the band’s first album on the Billboard 200 and was nominated for the Grammy for Best Alternative Music Album. It won four Libera Awards, including Record of the Year.']
    ]
  },
  {
    id: 'piss-in-the-wind',
    audio: true,
    highlightSeconds: 31,
    featured: 1,
    title: 'Piss in the Wind',
    artist: 'Joji',
    year: 2026,
    label: 'Palace Creek',
    rpm: '33⅓',
    art: 'tree',
    artNote: 'After the cover: a lone tree under a red sky.',
    label_colors: {paper: '#b3221c', ink: '#fbe3dc', ring: '#170707'},
    lede: 'Twenty songs, most under three minutes, on his own label for the first time.',
    tracks: [
      ['Pixelated Kisses', '1:50'], ['Cigarette', '1:51'], ['Last of a Dying Breed', '2:30'], ['Love You Less', '3:21'], ['If It Only Gets Better', '1:09'],
      ['Love Me Better', '1:53'], ['Piece of You', '2:15'], ['Hotel California', '2:09'], ['Tarmac', '1:35'], ['Forehead Touch the Ground', '1:57'],
      ['Past Won’t Leave My Bed', '2:46'], ['Fade to Black', '1:16'], ['Can’t See Sh*t in the Club', '2:52'], ['Sojourn', '2:56'], ['DYKILY', '2:38'],
      ['Silhouette Man', '1:26'], ['Rose Colored', '2:34'], ['Horses to Water', '2:17'], ['Strange Home', '2:50'], ['Dior', '1:54']
    ],
    facts: [
      ['Costco samplers', 'That is how Joji describes the short songs. “Pixelated Kisses”, the last one written, took about thirty minutes. Others went through six months of revisions.'],
      ['Joe G.', 'For press, interviews and videos he sent a look-alike, the actor Robert Birdsall, whom fans named “Joe G.”'],
      ['The wax cut', 'The vinyl leaves out “Fragments” and swaps “Rose Colored” and “Silhouette Man”. The tracklist here follows the record.'],
      ['His own label', 'His first album after leaving 88rising, released on his own Palace Creek. It opened at number five on the Billboard 200.']
    ]
  },
  {
    id: 'son-of-spergy',
    audio: true,
    highlightSeconds: 32,
    featured: 6,
    title: 'Son of Spergy',
    artist: 'Daniel Caesar',
    year: 2025,
    label: 'Republic',
    rpm: '33⅓',
    art: 'portrait',
    artNote: 'After the cover: a portrait on crimson, three symbols in the corner.',
    label_colors: {paper: '#9e1b1b', ink: '#f6e2cf', ring: '#2f4a2a'},
    lede: '“It’s about religion, but more importantly, it’s about my father.”',
    tracks: [
      ['Rain Down', '3:07'], ['Have a Baby (With Me)', '3:45'], ['Call on Me', '2:49'], ['Baby Blue', '5:57'], ['Root of All Evil', '4:25'], ['Who Knows', '3:50'],
      ['Moon', '5:17'], ['Touching God', '4:41'], ['Sign of the Times', '3:51'], ['Emily’s Song', '2:54'], ['No More Loving (On Women I Don’t Love)', '3:18'], ['Sins of the Father', '7:50']
    ],
    facts: [
      ['Spergy', 'Spergy is the nickname of his father, Norwill Simmonds, a gospel singer and Adventist preacher. Caesar left home at seventeen; the album reads as a reconciliation.'],
      ['Family on the record', 'His father sings on “Baby Blue” and preaches at the end of it. His brother Zachary appears on “No More Loving”.'],
      ['Around the world', 'Recorded over several years in Paris, at Electric Lady in New York, Westlake in Los Angeles, GoldenEye in Jamaica, Real World in Bath, Santorini and Toronto.'],
      ['Company', 'Bon Iver, Sampha, Yebba and Blood Orange all appear. It opened at number four on the Billboard 200, his first top-ten debut in the US.']
    ]
  },
  {
    id: 'miss-dong',
    audio: true,
    highlightSeconds: 34,
    featured: 4,
    title: 'Miss Dong',
    artist: 'Song Dongye',
    edition: 'Greatest Hits',
    format: '12″ LP',
    rpm: '33⅓',
    art: 'courtyard',
    artNote: '宋冬野《董小姐》 — A guitar under a tree by the courtyard gate.',
    label_colors: {paper: '#813c39', ink: '#f8e8c5', ring: '#cc9b72'},
    lede: 'Song Dongye wrote “董小姐” about a friend of his. I got the record from a friend of mine.',
    // Track order from the 12″ LP listings on Ruten (22641881230759, 22624880039802).
    trackNote: 'Times are from the original digital releases.',
    tracks: [
      ['郭源潮', '7:25'], ['安和桥', '4:10'], ['斑马，斑马', '4:13'], ['董小姐', '5:10'], ['莉莉安', '4:12'],
      ['关忆北', '4:55'], ['卡比巴拉的海', '4:24'], ['空港曲', '5:00'], ['连衣裙', '5:10'], ['鸽子', '4:04']
    ],
    facts: [
      ['My copy', 'My Chinese friend Yaoru gave me this one. It’s the first vinyl record anyone’s ever given me.'],
      ['Miss Dong', 'Dong was a photographer. Song Dongye went to pick up some photos she’d taken of him and the two got talking on a walk near Beijing’s Drum Tower. He wrote the song in May 2012.'],
      ['A cover', 'In June 2013, a contestant called Zuo Li sang “董小姐” on the TV show Super Boy. A lot of people first heard Song Dongye’s song in somebody else’s voice.'],
      ['On this LP', 'Eight of these ten Mandarin folk songs are on his 2013 album 安和桥北. The other two, “郭源潮” and “空港曲”, came out as singles in 2017.']
    ]
  },
  {
    // https://pitchfork.com/features/interview/9595-true-myth-a-conversation-with-sufjan-stevens/
    id: 'carrie-and-lowell',
    audio: true,
    highlightSeconds: 32,
    featured: 2,
    title: 'Carrie & Lowell',
    artist: 'Sufjan Stevens',
    year: 2015,
    label: 'Asthmatic Kitty',
    rpm: '33⅓',
    art: 'oregon',
    artNote: 'Three summers in Oregon, framed like a family Polaroid.',
    label_colors: {paper: '#e6ce98', ink: '#35241b', ring: '#90542f'},
    lede: 'A record named after his mother and stepfather, full of the places they took him as a child.',
    tracks: [
      ['Death with Dignity', '3:59'], ['Should Have Known Better', '5:05'], ['All of Me Wants All of You', '3:41'],
      ['Drawn to the Blood', '3:16'], ['Fourth of July', '4:38'], ['The Only Thing', '4:41'], ['Carrie & Lowell', '3:14'],
      ['Eugene', '2:26'], ['John My Beloved', '5:06'], ['No Shade in the Shadow of the Cross', '2:38'], ['Blue Bucket of Gold', '4:43']
    ],
    facts: [
      ['Three summers', 'Stevens grew up in Michigan. Between the ages of five and eight he spent three summers with Carrie and Lowell in Oregon. One of the places that made it into a song title was Eugene.'],
      ['Lowell', 'Lowell Brams stayed in touch with the family long after he and Carrie divorced. By the time this record came out he was running Asthmatic Kitty, the label that released it.'],
      ['Room tone', 'Stevens recorded parts of the album alone in his office one summer. Listen closely and you can hear the little air conditioner running behind him.'],
      ['Ten years later', 'The anniversary pressing includes an early take of “Mystery of Love”. It started here, with just a guitar and a voice, years before he recorded it again for Call Me by Your Name.']
    ]
  },
  {
    // https://botanicalhouse.bandcamp.com/album/for-lovers-2004
    // https://kumomi.org/2020/04/26/lamp-koibito-e-interviews-liner-notes-2004/
    id: 'for-lovers',
    audio: true,
    highlightSeconds: 30,
    featured: 3,
    title: 'For Lovers',
    artist: 'Lamp',
    year: 2004,
    label: 'Motel Bleu',
    rpm: '33⅓',
    art: 'lastTrain',
    artNote: 'A rainy train window for “Last Train at 25 O’Clock”.',
    label_colors: {paper: '#91b9ae', ink: '#17332d', ring: '#f6e4ad'},
    lede: 'Eight songs about love. The first is over in a minute and fifteen seconds.',
    tracks: [
      ['恋人へ', '1:15'], ['ひろがるなみだ', '4:34'], ['最終列車は25時', '4:23'], ['日曜日のお別れ', '5:06'],
      ['明日になれば僕は', '3:51'], ['雨のメッセージ', '5:26'], ['愛の言葉', '3:46'], ['恋は月の蔭に', '5:09']
    ],
    facts: [
      ['恋人へ', 'Lamp released their second album on February 11, 2004. The English title is also the name of the short opening song, “For Lovers”.'],
      ['One more hour', 'The third track is “Last Train at 25 O’Clock”. One in the morning, if you’re still counting the hours of the day before.'],
      ['Her words', 'Taiyo Someya gave Kaori Sakakibara a draft of “Out on Sunny Sunday”. She kept the outline, changed the point of view and rewrote the story in her own words.'],
      ['Twenty years', 'Lamp sold the first vinyl pressing at their shows in 2024. A black vinyl edition reached shops in March 2025.']
    ]
  },
  {
    // https://www.fishmans.jp/discography/detail.php?genre=disc&id=10
    // https://musicbrainz.org/release/1fc167e1-7c11-438f-a9c1-9dcb5c4bd72e
    id: 'long-season',
    audio: true,
    highlightSeconds: 36,
    featured: 1,
    title: 'Long Season',
    artist: 'Fishmans',
    year: 1996,
    label: 'Polydor',
    rpm: '33⅓',
    art: 'forest',
    artNote: 'A clearing in the woods, after the green of the sleeve.',
    label_colors: {paper: '#84aa49', ink: '#162409', ring: '#d6db9e'},
    lede: 'One song long enough that you have to get up halfway through and turn the record over.',
    tracks: [['Long Season', '35:16']],
    trackNote: 'The LP splits the suite after the third of its five parts.',
    facts: [
      ['Season', 'Fishmans already had a six-minute single called “Season”. They took it back into the studio and came out with a whole album built around it.'],
      ['Across Tokyo', 'Shinji Sato had just got his driver’s licence. One of the first images in the song is a drive clear across Tokyo.'],
      ['The opening', 'First there’s a splash. Then the bass settles into place and the piano starts going round and round. Listen for the little music box that comes in later.'],
      ['The voices', 'Sato sings the lead. Among the voices that come in behind him is the Japanese singer UA.']
    ]
  },
  {
    // https://radiohead.bandcamp.com/album/in-rainbows
    id: 'in-rainbows',
    audio: true,
    highlightSeconds: 35,
    featured: 4,
    title: 'In Rainbows',
    artist: 'Radiohead',
    year: 2007,
    label: 'XL Recordings',
    rpm: '33⅓',
    art: 'spectrum',
    artNote: 'An arc of red, yellow and blue scattering across black.',
    label_colors: {paper: '#eb5828', ink: '#180e12', ring: '#67b6d7'},
    lede: 'On October 10, 2007, Radiohead put the album on their website and left the price up to you.',
    tracks: [
      ['15 Step', '3:57'], ['Bodysnatchers', '4:02'], ['Nude', '4:15'], ['Weird Fishes/Arpeggi', '5:18'], ['All I Need', '3:48'],
      ['Faust Arp', '2:09'], ['Reckoner', '4:50'], ['House of Cards', '5:28'], ['Jigsaw Falling into Place', '4:08'], ['Videotape', '4:39']
    ],
    facts: [
      ['Count to five', 'Try counting along to the opening of “15 Step”. The beat comes round again after five. The children cheering on the track were recorded at the Matrix Arts Centre in Oxfordshire.'],
      ['The sleeve', 'Stanley Donwood threw wax at paper and put prints through acid baths. One of his reference points for the artwork was NASA’s photography of space.'],
      ['On vinyl', 'The first box set spread these ten songs across two 45 rpm records. The standard LP fits them on one, with “Faust Arp” opening the second side.'],
      ['In pieces', 'Radiohead released the individual parts of “Nude” and “Reckoner” for people to remix. You could listen to the results on the band’s website.']
    ]
  },
  {
    // https://cocteautwins.com/heaven-or-las-vegas.html
    id: 'heaven-or-las-vegas',
    audio: true,
    highlightSeconds: 32,
    featured: 5,
    title: 'Heaven or Las Vegas',
    artist: 'Cocteau Twins',
    year: 1990,
    label: '4AD',
    rpm: '33⅓',
    art: 'ribbons',
    artNote: 'Long trails of light in pink and amber, after the sleeve.',
    label_colors: {paper: '#ae2458', ink: '#ffeacc', ring: '#f59961'},
    lede: 'Elizabeth Fraser, Robin Guthrie and Simon Raymonde made this record in their own studio in London.',
    tracks: [
      ['Cherry-Coloured Funk', '3:13'], ['Pitch the Baby', '3:17'], ['Iceblink Luck', '3:18'], ['Fifty-Fifty Clown', '3:16'],
      ['Heaven or Las Vegas', '4:57'], ['I Wear Your Ring', '3:41'], ['Fotzepolitic', '3:31'], ['Wolf in the Breast', '3:32'],
      ['Road, River and Rail', '3:22'], ['Frou-Frou Foxes in Midsummer Fires', '5:37']
    ],
    facts: [
      ['September Sound', 'The band wrote, recorded and produced the album at September Sound. It came out in September too, on the 17th.'],
      ['The sleeve', 'Paul West designed the cover around a photograph by Andy Rumball. The colour runs right through the lettering.'],
      ['Iceblink Luck', 'The first single reached number 38 in the UK. The album got all the way to number seven.'],
      ['Twenty-two years', 'In 2012 Fraser returned to three of these songs at her own Meltdown festival. She gave “Cherry-Coloured Funk”, “Pitch the Baby” and the closing track new arrangements.']
    ]
  },
  {
    // https://en.wikipedia.org/wiki/Grace_(Jeff_Buckley_album)
    id: 'grace',
    audio: true,
    highlightSeconds: 36,
    featured: 7,
    title: 'Grace',
    artist: 'Jeff Buckley',
    year: 1994,
    label: 'Columbia',
    rpm: '33⅓',
    art: 'microphone',
    artNote: 'A silver microphone caught in the stage lights.',
    label_colors: {paper: '#7e241d', ink: '#ffe6b1', ring: '#ca9269'},
    lede: 'The song Jeff Buckley was listening to when the cover photo was taken is the last one on the record.',
    tracks: [
      ['Mojo Pin', '5:42'], ['Grace', '5:22'], ['Last Goodbye', '4:35'], ['Lilac Wine', '4:32'], ['So Real', '4:43'],
      ['Hallelujah', '6:53'], ['Lover, You Should’ve Come Over', '6:43'], ['Corpus Christi Carol', '2:56'],
      ['Eternal Life', '4:52'], ['Dream Brother', '5:26']
    ],
    facts: [
      ['Dream Brother', 'Merri Cyr took the photograph while Buckley listened to a playback of “Dream Brother”. He’d found the sequinned jacket in a thrift shop.'],
      ['The first two', 'Buckley wrote both “Mojo Pin” and “Grace” with guitarist Gary Lucas. They’d played the songs together in Lucas’s band Gods and Monsters.'],
      ['Woodstock', 'Andy Wallace produced, engineered and mixed the record. They recorded most of it at Bearsville Studios in Woodstock, New York.'],
      ['Hallelujah', 'Leonard Cohen wrote it. John Cale recorded his own version in 1991, and it was Cale’s arrangement that Buckley worked from.']
    ]
  },
  {
    // https://www.theguardian.com/culture/2016/may/31/how-we-made-moon-safari-air-jean-benoit-dunckel-nicolas-godin-interview
    id: 'moon-safari',
    audio: true,
    highlightSeconds: 36,
    featured: 1,
    title: 'Moon Safari',
    artist: 'Air',
    year: 1998,
    label: 'Source',
    rpm: '33⅓',
    art: 'moon',
    artNote: 'A small moon rising over a sea of clouds.',
    label_colors: {paper: '#93c7e1', ink: '#15264c', ring: '#ffdd85'},
    lede: 'Jean-Benoît Dunckel had studied astrophysics. He got the other half of the album title from reading Ray Bradbury.',
    tracks: [
      ['La Femme d’argent', '7:08'], ['Sexy Boy', '4:57'], ['All I Need', '4:28'], ['Kelly Watch the Stars', '3:44'],
      ['Talisman', '4:16'], ['Remember', '2:34'], ['You Make It Easy', '4:00'], ['Ce matin-là', '3:38'],
      ['New Star in the Sky', '5:38'], ['Le Voyage de Pénélope', '3:10']
    ],
    facts: [
      ['Safari', 'Dunckel remembered a Ray Bradbury story in which people travel back in time to see dinosaurs. He liked the word “safari” and kept it for the record.'],
      ['A borrowed bass', 'Nicolas Godin borrowed a Höfner bass from the sixties and plugged it into his guitar amp. He played a riff for Dunckel, who came up with the words “Sexy Boy” on the spot.'],
      ['Abbey Road', 'When Air went to London to record the strings, they were too shy to talk to the orchestra. Arranger David Whitaker took them home to the countryside and they talked about Rachmaninoff.'],
      ['Kelly', 'Godin had a favourite character on Charlie’s Angels. That’s the Kelly in “Kelly Watch the Stars”.']
    ]
  }
];
