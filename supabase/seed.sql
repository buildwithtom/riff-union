-- Original project-owned arrangements. Safe to repeat without replacing edits.
do $seed$
declare d jsonb; a uuid; s uuid; r jsonb:=jsonb_build_object('status','Original','source','Riff Union original catalogue','holder','Riff Union','reference','docs/CONTENT_POLICY.md','attribution','Riff Union','territory','Worldwide','expiry','');
begin
 for d in select value from jsonb_array_elements($songs$[
  {
    "slug": "after-the-rain",
    "title": "After the Rain",
    "aliases": [],
    "language": "English",
    "artist": "Riff Union",
    "key": "G",
    "bpm": 76,
    "meter": "4/4",
    "difficulty": "Intermediate",
    "description": "Let the open strings ring. Split the last bar between Dsus4 and D.",
    "sections": [
      {
        "title": "Verse",
        "lines": [
          [
            {
              "chord": "Gmaj7",
              "lyric": "Tin roofs tick in half time, "
            },
            {
              "chord": "Em7",
              "lyric": "puddles hold the sky."
            }
          ],
          [
            {
              "chord": "Cadd9",
              "lyric": "One small boat of folded news goes "
            },
            {
              "chord": "Dsus4",
              "lyric": "sailing "
            },
            {
              "chord": "D",
              "lyric": "by."
            }
          ],
          [
            {
              "chord": "Gmaj7",
              "lyric": "Lift the latch and lean out, "
            },
            {
              "chord": "Em7",
              "lyric": "hear the gutters hum."
            }
          ],
          [
            {
              "chord": "Cadd9",
              "lyric": "Underneath the empty pail a "
            },
            {
              "chord": "Dsus4",
              "lyric": "little "
            },
            {
              "chord": "D",
              "lyric": "drum."
            }
          ]
        ]
      },
      {
        "title": "Chorus",
        "lines": [
          [
            {
              "chord": "Gmaj7",
              "lyric": "After the rain, the lane sings, "
            },
            {
              "chord": "Em7",
              "lyric": "every stone a key."
            }
          ],
          [
            {
              "chord": "Cadd9",
              "lyric": "Tap another tune against the "
            },
            {
              "chord": "Dsus4",
              "lyric": "mango "
            },
            {
              "chord": "D",
              "lyric": "tree."
            }
          ]
        ]
      }
    ],
    "capo": 0,
    "composer": "Riff Union",
    "transliteration": ""
  },
  {
    "slug": "kadalkkaattu",
    "title": "കടൽക്കാറ്റ്",
    "transliteration": "Kadalkkaattu",
    "aliases": [
      "Kadalkaattu",
      "Kadal Kaatu",
      "Kadal Kaattu",
      "Kadalkattu",
      "Sea Breeze"
    ],
    "language": "Malayalam",
    "artist": "Riff Union",
    "key": "D",
    "bpm": 84,
    "meter": "4/4",
    "difficulty": "Beginner",
    "description": "Strum once on each beat and let the high strings ring through each change.",
    "sections": [
      {
        "title": "Verse",
        "lines": [
          [
            {
              "chord": "D",
              "lyric": "ഉപ്പുകാറ്റിൽ "
            },
            {
              "chord": "G",
              "lyric": "ഉണരും തീരം"
            }
          ],
          [
            {
              "chord": "A",
              "lyric": "വല വിരിക്കും "
            },
            {
              "chord": "D",
              "lyric": "നേരം വന്നു"
            }
          ],
          [
            {
              "chord": "D",
              "lyric": "വള്ളപ്പാടിൽ "
            },
            {
              "chord": "G",
              "lyric": "വെള്ളിച്ചായം"
            }
          ],
          [
            {
              "chord": "A",
              "lyric": "അല വരച്ച "
            },
            {
              "chord": "D",
              "lyric": "വരികൾ മാഞ്ഞു"
            }
          ]
        ]
      },
      {
        "title": "Chorus",
        "lines": [
          [
            {
              "chord": "G",
              "lyric": "കടൽക്കാറ്റേ, "
            },
            {
              "chord": "D",
              "lyric": "കൂടെ വാ"
            }
          ],
          [
            {
              "chord": "A",
              "lyric": "ഈ വഴിയേ "
            },
            {
              "chord": "D",
              "lyric": "പാടി വാ"
            }
          ]
        ]
      }
    ],
    "capo": 0,
    "composer": "Riff Union"
  },
  {
    "slug": "porch-light",
    "title": "Porch Light",
    "aliases": [],
    "language": "English",
    "artist": "Riff Union",
    "key": "C",
    "bpm": 90,
    "meter": "3/4",
    "difficulty": "Beginner",
    "description": "Count a gentle three to each bar. Pick the bass on one and brush the higher strings on two and three.",
    "sections": [
      {
        "title": "Verse",
        "lines": [
          [
            {
              "chord": "C",
              "lyric": "Paint flakes off the "
            },
            {
              "chord": "Am",
              "lyric": "blue front door."
            }
          ],
          [
            {
              "chord": "F",
              "lyric": "Dust draws little "
            },
            {
              "chord": "G",
              "lyric": "maps on the floor."
            }
          ],
          [
            {
              "chord": "C",
              "lyric": "Keys in a saucer, "
            },
            {
              "chord": "Am",
              "lyric": "shoes in a row,"
            }
          ],
          [
            {
              "chord": "F",
              "lyric": "someone left a "
            },
            {
              "chord": "G",
              "lyric": "lamp down low."
            }
          ]
        ]
      },
      {
        "title": "Refrain",
        "lines": [
          [
            {
              "chord": "F",
              "lyric": "Leave that porch light "
            },
            {
              "chord": "C",
              "lyric": "warm and small."
            }
          ],
          [
            {
              "chord": "G",
              "lyric": "Its little square is "
            },
            {
              "chord": "C",
              "lyric": "home, that's all."
            }
          ]
        ]
      }
    ],
    "capo": 0,
    "composer": "Riff Union",
    "transliteration": ""
  }
]$songs$::jsonb) loop
  if exists(select from studio.arrangements where slug=d->>'slug') then continue; end if;
  insert into studio.songs default values returning id into s;
  a:=gen_random_uuid();
  insert into studio.arrangements(id,song_id,slug) values(a,s,d->>'slug');
  perform studio.check_sheet(d,r,true);
  perform studio.record_version(a,1,d,r);
  update studio.arrangements set head=1,generation=1,published=1 where id=a;
  insert into studio.events(arrangement_id,action,revision) values(a,'publish',1);
 end loop;
end $seed$;
