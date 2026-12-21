/* Festival calendar and foreground art for the sidebar card (drawn by weather.js).
   A festival shows for the 7 days ending on its date.

   dates: "MM-DD" repeats every year; a list of "YYYY-MM-DD" is for festivals that move.
   MOVING DATES ARE LISTED UP TO 2028. Add more before then. Panchang and moon sighting
   can differ by a day between regions.

   Art: up to 5 rows x 28 columns, sat on the bottom of the card. Each frame is an array
   of rows; two or more frames animate. Spaces are see-through at the ends of a row. */
window.FESTIVALS = (function () {
  var r = String.raw;

  /* 4th Thursday of November */
  function thanksgiving(y) {
    var first = new Date(y, 10, 1).getDay();
    return new Date(y, 10, 1 + ((4 - first + 7) % 7) + 21);
  }

  return [
    /* New Year runs forward, Jan 1 to 7, so its date here is the 7th */
    { id: "newyear", text: "happy new year!", dates: "01-07", burst: true, frames: [
      [r`  *   .    *    .    *`, r`     _      _      _`, r`    |~|    |~|    |~|`, r`    \_/    \_/    \_/`, r`    _|_    _|_    _|_`],
      [r`  .   *    .    *    .`, r`     _      _      _`, r`    |*|    |.|    |*|`, r`    \_/    \_/    \_/`, r`    _|_    _|_    _|_`]
    ]},
    { id: "nye", text: "new year's eve, almost there!", dates: "12-31", burst: true, frames: [
      [r`          .--"--.`, r`    *    /   |   \     .`, r`        |    o    |`, r`    .    \       /     *`, r`          '-----'`],
      [r`          .--"--.`, r`    .    /  \    \     *`, r`        |    o    |`, r`    *    \       /     .`, r`          '-----'`]
    ]},
    { id: "valentines", text: "happy valentine's day!", dates: "02-14", frames: [
      [r`      .:::.   .:::.`, r`     :::::::.:::::::`, r`     ':::::::::::::'`, r`       ':::::::::'`, r`          ':'`],
      [r`       .::.   .::.`, r`      ::::::.::::::`, r`       ':::::::::'`, r`         ':::::'`, r`           '`]
    ]},
    { id: "eid", text: "eid mubarak!", dates: ["2027-03-10", "2028-02-27"], frames: [
      [r`   _|_     _..       _|_`, r`  /   \   / .'  *   /   \ `, r`  | * |  |  |       | * |`, r`  \___/   \ '.      \___/`, r`            ''`],
      [r`   _|_     _..       _|_`, r`  /   \   / .'  .   /   \ `, r`  | . |  |  |       | . |`, r`  \___/   \ '.      \___/`, r`            ''`]
    ]},
    { id: "ganesh", text: "ganpati bappa morya!", dates: ["2027-09-04", "2028-08-23"], frames: [
      [r`            ,`, r`           /|\ `, r`      _   (|||)   _`, r`     /|\  '---'  /|\ `, r`   \===================/`],
      [r`            '`, r`           /|\ `, r`      _   (|||)   _`, r`     /|\  '---'  /|\ `, r`   \===================/`]
    ]},
    /* starts: first night. dates: the day before Dussehra */
    { id: "navratri", text: "happy navratri! garba time", starts: ["2027-09-30", "2028-09-19"],
      dates: ["2027-10-08", "2028-09-26"], frames: [
      [r`    \o      o/     \o`, r` x---|\    /|---x   |\---x`, r`    / \    / \     / \ `, r`   ^^^^^  ^^^^^   ^^^^^`],
      [r`     o/    \o       o/`, r`  x-/|      |\-x  x-/|`, r`    / \    / \     / \ `, r`    ^^^^^  ^^^^^   ^^^^^`]
    ]},
    { id: "dussehra", text: "happy dussehra!", dates: ["2027-10-09", "2028-09-27"], burst: true, frames: [
      [r`   |)`, r`   | )          .---.`, r`  >|--)---->   ( (@) )`, r`   | )          '---'`, r`   |)            /_\ `],
      [r`   |)`, r`   | )          .---.`, r`   |  )  >---->( (@) )`, r`   | )          '---'`, r`   |)            /_\ `]
    ]},
    { id: "diwali", text: "happy diwali!", dates: ["2027-10-29", "2028-10-17"], burst: true, frames: [
      [r`      )       )       )`, r`     ( )     ( )     ( )`, r`   __ | __ __ | __ __ | __`, r`   \_____/ \_____/ \_____/`],
      [r`      (       (       (`, r`     ( )     ( )     ( )`, r`   __ | __ __ | __ __ | __`, r`   \_____/ \_____/ \_____/`]
    ]},
    { id: "halloween", text: "happy halloween!", dates: "10-31", frames: [
      [r`      _)_           _)_`, r`    /^   ^\       /^   ^\ `, r`   |   ^   |     |   ^   |`, r`    \ vvv /       \ www /`],
      [r`      _)_           _)_`, r`    /-   -\       /^   ^\ `, r`   |   ^   |     |   ^   |`, r`    \ vvv /       \ www /`]
    ]},
    { id: "thanksgiving", text: "happy thanksgiving!", dates: thanksgiving, only: "US", frames: [
      [r`        \\\ | ///`, r`       \\\\\|/////    _`, r`        (  o o  )>   (_)`, r`         \__v__/    (___)`, r`           " "`]
    ]},
    { id: "christmas", text: "merry christmas!", dates: "12-25", frames: [
      [r`            *`, r`           /o\       _`, r`          /.*.\    _|_|_`, r`         /o.*.o\  |__|__|`, r`           |_|    |__|__|`],
      [r`            +`, r`           /.\       _`, r`          /*o*\    _|_|_`, r`         /.o*o.\  |__|__|`, r`           |_|    |__|__|`]
    ]}
  ];
})();
