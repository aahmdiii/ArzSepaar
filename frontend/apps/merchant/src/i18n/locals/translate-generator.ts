const fs = require('node:fs');
const { parse } = require("csv-parse");
const axios = require('axios');
const path = require('path');

let fileContent: any;

async function downloadFile(url: string) {
  try {
    const response = await axios({
      method: 'GET',
      url: url,
      responseType: 'stream',
    });

    response.data.on('data', (chunk: any) => {
      fileContent += chunk.toString();
    });

    return new Promise((resolve: any, reject: any) => {
      response.data.on('end', () => {
        resolve();
      });
      response.data.on('error', (err: any) => {
        reject(err);
      });
    });
  } catch (error) {
    console.error('Error downloading file:', error);
    throw error;
  }
}

const url = 'https://docs.google.com/spreadsheets/d/1FBoxF0O-s_dLVW6MnqmbljnDlDmN6rFyS0YgDQc-rDY/export?format=csv';
const main = async () => {
  await downloadFile(url)
    .then(() => {
      console.log('File downloaded successfully!');
    })
    .catch(error => {
      console.error('Error downloading file:', error);
    });
  const languages = [
    {
      title: 'en'
    },
    {
      title: 'pl'
    },
    {
      title: 'ru'
    },
    {
      title: 'es'
    }
  ];

  languages.map((item, i) => {
    let res = {};
    parse(fileContent, { delimiter: ',' })
      .on('data', function (row: any) {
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
      .on('end', function () {
        console.log(res);
        const outputPath = path.join(__dirname, `${item.title}.generated.json`);
        fs.writeFile(outputPath, JSON.stringify(res), (err: any) => {
          if (err) {
            console.error(err);
          } else {
            console.log(`The ${item.title} file has been created`);
          }
        });
      });
  });
}

main();
