const fs = require('node:fs');
const { parse } = require("csv-parse");

const main = async () => {
  const languages = [
    {
      title: 'en'
    },
    {
      title: 'ru'
    },
    {
      title: 'es'
    },
    {
      title: 'pl'
    }
  ];
  languages.map((item, i) => {
    let res = {}
    fs.createReadStream("./simple.csv")
      .pipe(parse({ delimiter: "," }))
      .on("data", function (row:any) {
        const key = row[0].split(".");
        const val = row[i + 1];

        let cur: any = res;
        for (let d = 0; d < key.length; d++) {
          if (d === key.length - 1) {
            cur[key[d]] = val;
          } else {
            if (!(key[d] in cur)) {
              cur[key[d]] = {};
            }

            cur = cur[key[d]]
          }
        }
      })
      .on("end", function () {
        console.log(res)
        fs.writeFile(`${item.title}.json`, JSON.stringify(res), (err:any) => {
          if (err) {
            console.error(err);
          } else {
            console.log("The 'en' file has been created");
          }
        });
      })
  })
}

main()
