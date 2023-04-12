import React from 'react';
import SearchBox from './SearchBox';
import styles from './PanelContentTableWithdrawalsTab.module.scss';

const tableHead = [
  { item: 'id' },
  { item: 'Amount' },
  { item: 'Cryptocurrency Amount' },
  { item: 'Status' },
  { item: 'Wallet address' },
  { item: 'Date' },
];
const Counter = { item: 1 };
const mockTableData = [
  {
    id: '4363575b-9b92-4fda-a87a-77fced8f3e45',
    amount: 3157361.9,
    cryptocurrency_amount: '4dae059b-18e3-484b-9a1f-7ad1420e651b',
    status: 'Completed',
    wallet_address: '1Nfnhjh5Hmip1NvWWS3c3e1Lx6jDWZnTZX',
    date: '11/8/2021',
  },
  {
    id: '5e87c545-d62a-4d2e-ad18-5517b00579d8',
    amount: 39160588.0,
    cryptocurrency_amount: '6cc494a7-d6c0-48f2-bfe0-a50d3b57c008',
    status: 'Completed',
    wallet_address: '1BkNtC6Fhv2czrxf3hPEe5J258qfLbhyfJ',
    date: '4/11/2021',
  },
  {
    id: '2f063e6e-1d06-4a42-affd-2b1b6b437086',
    amount: 41816308.0,
    cryptocurrency_amount: '5cd26e74-0754-4dde-bd43-6c083549de39',
    status: 'Completed',
    wallet_address: '1PDTLPaihcbJKpM459knQw2B9H7Zng9ieJ',
    date: '8/3/2021',
  },
  {
    id: 'c29c2ea1-490f-4a1e-a78b-a3f7df728e7b',
    amount: 29610634.0,
    cryptocurrency_amount: '39b9a94e-2e0f-46ae-af14-ce3bb7d54763',
    status: 'Completed',
    wallet_address: '1K7apDP3HoG9kPYXXUQrM8S4VbWvyyZyAH',
    date: '9/13/2020',
  },
  {
    id: '79a763c9-c95b-4188-ba8c-b9fc876ee12b',
    amount: 11012761.0,
    cryptocurrency_amount: '2ffc4765-53ea-4746-b027-eabeaee8aa9b',
    status: 'Completed',
    wallet_address: '1FjrMiFEkKDt2wEpr3coAoAyK5EwwFxR1e',
    date: '10/1/2020',
  },
  {
    id: 'a8f00ab7-e5f2-4905-8447-24accc85015e',
    amount: 46393629.0,
    cryptocurrency_amount: 'a51b7b79-ba99-4ba9-a4aa-4ddc0a0d7180',
    status: 'Completed',
    wallet_address: '1HxHtcH4PG2yp6tGtXLgsrcSZfEphf78b2',
    date: '9/12/2020',
  },
  {
    id: '78a178c3-fe51-43af-96af-3e3a956594c0',
    amount: 33768937.0,
    cryptocurrency_amount: '4b4e658d-bf5c-4f0f-9aac-2fa2f5f0ed79',
    status: 'Completed',
    wallet_address: '1FUggvdC74hPRiEVC26xetKuxjybbPhsKm',
    date: '11/30/2021',
  },
  {
    id: '66b2ab70-e22d-4d57-b078-27c921293b9f',
    amount: 34624896.0,
    cryptocurrency_amount: 'f9acd0ad-3407-4836-ab03-10543e1806b0',
    status: 'Canceled',
    wallet_address: '113tQyhwZC5mzeRA7FHrijZJrhKTPPRFdm',
    date: '12/17/2020',
  },
  {
    id: 'c7a31e2e-4374-4a34-8f60-9efebac9a2a7',
    amount: 45783498.0,
    cryptocurrency_amount: 'd84619af-9f57-47e6-8414-9af80f6db8da',
    status: 'Canceled',
    wallet_address: '123WBuSpZBHRfWC1TBq8cQ8YBH25GxebdH',
    date: '12/22/2021',
  },
  {
    id: '65309b87-47b0-43ad-95b0-0c9026355551',
    amount: 45650964.0,
    cryptocurrency_amount: '76df40f0-cc1a-416a-a900-8c51919d9212',
    status: 'Completed',
    wallet_address: '19Jqhqcvq4wUruRjt7rigADHbDWwpzwEz',
    date: '11/23/2021',
  },
  {
    id: '1136aeb7-d57e-4910-9a99-972ea0ddff37',
    amount: 31209165.0,
    cryptocurrency_amount: 'cfc07de8-f3e5-4935-8f56-88b908ea96dd',
    status: 'Completed',
    wallet_address: '1HcUaw6RmMwpJLxaLdYFMRjKQYfMx7kz7T',
    date: null,
  },
  {
    id: '2a83ab9a-be17-4dec-b053-9599600ba28f',
    amount: 13798469.0,
    cryptocurrency_amount: 'c6755208-f529-40ba-8ef7-c1145ca7b292',
    status: 'Completed',
    wallet_address: '1878edpAnsM5aMuyoQShotV4X99EYWN8oY',
    date: '1/24/2022',
  },
  {
    id: '5832cb9b-9605-4b45-abdc-86afba5efce4',
    amount: 24323953.0,
    cryptocurrency_amount: 'b962952d-988e-4e7c-a6dc-73ab92c2a602',
    status: 'Completed',
    wallet_address: '1Q6z3v5ZYMKWuLSWT4rJ3SfQFNwVmACjYi',
    date: '1/29/2021',
  },
  {
    id: '8954c7e5-3e1d-446b-b552-8fad75d06777',
    amount: 2768347.4,
    cryptocurrency_amount: '4b7a6844-3a8b-43fa-a98d-736805d33d43',
    status: 'Completed',
    wallet_address: '1Q5CyPCxxJggpzwHksATqWHW4rBZudZFaC',
    date: '6/21/2021',
  },
  {
    id: '62640ee0-5cdf-4c6c-8977-dcfc85585be4',
    amount: 5334597.9,
    cryptocurrency_amount: '2c1bc330-4e27-4eca-964d-e614f594243c',
    status: 'Completed',
    wallet_address: '19fS1ZYCbS2mXJbnWrHrjDGX7dwLby7JnC',
    date: '10/30/2020',
  },
  {
    id: '6eec5bad-1784-440d-8723-21b41ed302ec',
    amount: 46089083.0,
    cryptocurrency_amount: '117839dd-311c-4838-9cea-c2a49397d3d7',
    status: 'Completed',
    wallet_address: '1P6RaGLeg3u1awb7wS6StVqdVJjp4XDnva',
    date: '9/12/2020',
  },
  {
    id: 'd3a0fc3c-b7d8-4f8e-970c-9c72be624edf',
    amount: 17325471.0,
    cryptocurrency_amount: '9fba8c78-bcd2-4d6f-a536-2658b7e58b3d',
    status: 'Completed',
    wallet_address: '1BMnVZDmDuBzCesp1UKBQN7Etw7t91Z1Fc',
    date: '9/4/2020',
  },
  {
    id: '33f61f98-f33e-4496-8e91-04eb6cbbaecc',
    amount: 44568384.0,
    cryptocurrency_amount: '6043f3d8-c8bc-4e9d-9428-5f535e5a7fd3',
    status: 'Canceled',
    wallet_address: '12NCww9NJGsLmdC11moU3aTnkBijmrKNCd',
    date: '8/15/2021',
  },
  {
    id: '68d3ff05-ca89-41b0-8311-c334a1d20f80',
    amount: 43377634.0,
    cryptocurrency_amount: '751bdd1d-2265-45c2-ae46-1fdd0e3f5122',
    status: 'Completed',
    wallet_address: '1Erghkkq3sM8QXAjNsBxUs33dJprEwZwVo',
    date: '10/21/2021',
  },
  {
    id: '8880eafd-fc18-4d22-a204-5c4ca00bc23f',
    amount: 40462893.0,
    cryptocurrency_amount: '81d3eb9f-50c8-4429-93d4-602c5ff56aad',
    status: 'Completed',
    wallet_address: '1JM12B5TrPBM7r35bfrYsbdNXUmFWvBTZa',
    date: '12/31/2020',
  },
  {
    id: '71a31f9d-9c61-47ad-972f-4a1fc49453a1',
    amount: 49633995.0,
    cryptocurrency_amount: '186032ab-e66d-4f4e-bdd1-a06e95d883a6',
    status: 'Completed',
    wallet_address: '1GjYtVaSWCP5J1U2KHs7SSKBf9RdQQ5PZw',
    date: null,
  },
  {
    id: '4062e12c-bf09-409e-bc45-1785f6d76af0',
    amount: 25913601.0,
    cryptocurrency_amount: 'e4452d8a-15ec-4787-867c-ab45985e60d3',
    status: 'Completed',
    wallet_address: '1JbYVpVmNW3o35ESmDBK9Rua72MyG7w238',
    date: '9/26/2020',
  },
  {
    id: 'b32d4521-2b78-46aa-9e91-82f8e1d4e6cf',
    amount: 15066296.0,
    cryptocurrency_amount: 'cb80c26f-adc7-4714-803f-46c4bb89bd95',
    status: 'Canceled',
    wallet_address: '1Gg7okLSxXxsuSMuHFaSaVQ6vbDaGBUtMa',
    date: '4/15/2021',
  },
  {
    id: '295639e2-5934-4bb3-a587-ffeb27cf2ff4',
    amount: 6094542.0,
    cryptocurrency_amount: 'e92385d1-eae5-41d0-957c-481e30dd1532',
    status: 'Completed',
    wallet_address: '13HzBt1muqEMnSdczLpfSh5kSxMjoy4kL4',
    date: '10/23/2020',
  },
  {
    id: '7692d8bb-7d1e-4156-92c0-dc5c444565ba',
    amount: 26078476.0,
    cryptocurrency_amount: '25d28f8c-d7cc-4a5b-9a84-153254f2a20d',
    status: 'Completed',
    wallet_address: '1LGWkeUPMgrQ3ZWQwkv6CDmcC2utfUVrXq',
    date: null,
  },
  {
    id: '533cc387-0b12-4702-81b8-33f629cd8956',
    amount: 19492607.0,
    cryptocurrency_amount: '43fe0d1e-8503-4c2f-8411-b30901436f1f',
    status: 'Completed',
    wallet_address: '115Axre9pcmqDJv4ys5fVWgTddmCMHuJGM',
    date: '1/19/2021',
  },
  {
    id: '082d6987-ed3b-4263-b2a6-cabf6e6d87ab',
    amount: 23942175.0,
    cryptocurrency_amount: '63e437ce-4e54-4cb6-a653-8f66d34242f7',
    status: 'Completed',
    wallet_address: '1Ngv8rz8YHWHQMYQUaDH2Go8XG43VH5bPC',
    date: '3/13/2021',
  },
  {
    id: 'c186a6ff-9401-43dc-8cee-3d32dd4eba56',
    amount: 15975838.0,
    cryptocurrency_amount: 'e31863c3-8dbc-43b1-ab7d-44ec673de407',
    status: 'Completed',
    wallet_address: '1Bgfc7ycetbNyojmo7HYtr1uaFEsQv9awi',
    date: '8/17/2021',
  },
  {
    id: '92490758-796a-4dd8-b749-a96d670fdf82',
    amount: 10980640.0,
    cryptocurrency_amount: 'ece750de-c647-43ac-9509-3df3f1322952',
    status: 'Completed',
    wallet_address: '174Dqd6upsqZdbhfHZ8HKeRym1RdDgaCPs',
    date: '9/22/2021',
  },
  {
    id: '4795f90b-b423-4533-b861-39ef7fad0c62',
    amount: 736461.0,
    cryptocurrency_amount: '2b782516-7ccb-4b1b-be67-1e47537449bc',
    status: 'Completed',
    wallet_address: '167BzEPyPZChrCDpi1aE66EubXy3R3nbTZ',
    date: '11/1/2020',
  },
  {
    id: '42ff90a8-d670-47c4-a812-58577809ac8b',
    amount: 3258286.5,
    cryptocurrency_amount: 'bfa6f185-b9a3-4df1-8c9a-7f65367bb4e8',
    status: 'Canceled',
    wallet_address: '169jwUzCPCs4mHX2p73jkUy6aGcVc7MwH4',
    date: '7/25/2021',
  },
  {
    id: '0aaa6120-1add-4ed7-8f1b-790e653cd109',
    amount: 9972106.0,
    cryptocurrency_amount: '4952bb86-8f0f-4a45-808c-9f6f6ac0db8a',
    status: 'Canceled',
    wallet_address: '1Jtt8m4jpvE9Yb3jTHAnAeE1tkUMJo4YHo',
    date: '11/8/2021',
  },
  {
    id: '2a65f93e-62a6-4700-8c24-75b2151115d7',
    amount: 22031427.0,
    cryptocurrency_amount: 'b040a771-29e5-468e-8c85-2d9845e15672',
    status: 'Canceled',
    wallet_address: '189iKt9ek9aavs7GQsW9bbSxdYNEEesZtm',
    date: '10/15/2020',
  },
  {
    id: 'e6c05ed6-3596-423f-8180-efbbd8dd2f8c',
    amount: 1204120.2,
    cryptocurrency_amount: '086ba006-980a-4740-8c84-50b8cfb69fbc',
    status: 'Completed',
    wallet_address: '1MTaRNEZfaUgob6KFVfAGHhpska1AZU2hZ',
    date: '8/29/2020',
  },
  {
    id: '351a14d2-503c-4f8c-be47-b294891d7be2',
    amount: 45047570.0,
    cryptocurrency_amount: '324a6d84-decb-44a7-8eca-60396ea96da9',
    status: 'Completed',
    wallet_address: '18eZJS86z7Z2RKYFuujzMNKaHiyuHmMxap',
    date: '11/5/2021',
  },
  {
    id: 'c393e3a0-b4fb-4fe8-b676-d1e6b0033f83',
    amount: 42780745.0,
    cryptocurrency_amount: '66f512fa-520b-446f-a835-8c5f9c40bab6',
    status: 'Completed',
    wallet_address: '19PbhRLKS5geBzPPbioT87fbNQWaagRz4k',
    date: '4/8/2021',
  },
  {
    id: '11659281-c870-4701-8068-bbc35e81c469',
    amount: 22699234.0,
    cryptocurrency_amount: '0b853e34-7d23-4804-b17d-d24ba3f93aa5',
    status: 'Canceled',
    wallet_address: '1Buwd1PETuckFxfDvN64mkDFhAUB8vcy5k',
    date: '11/7/2020',
  },
  {
    id: '3cc6fc4f-4b24-4e55-b870-db1c4bf371f7',
    amount: 18138763.0,
    cryptocurrency_amount: '70c04be2-8da8-456b-9533-55d3cd7b47a2',
    status: 'Completed',
    wallet_address: '1LgdSNBCg7PzZhoJRcVC9i9erfjVyq5dF6',
    date: '2/18/2022',
  },
  {
    id: 'b78ad24f-a4b9-4cd4-8175-f188324b7b26',
    amount: 7378974.0,
    cryptocurrency_amount: '7a487e12-c900-4791-b73a-cdd356498d6b',
    status: 'Completed',
    wallet_address: '1EB6sEUTZHSw7Z73fdw5zKNRrTY3Yie3kS',
    date: '11/14/2021',
  },
  {
    id: '2b17e7b9-b7fd-4225-b8a3-bfa75d501765',
    amount: 1042237.5,
    cryptocurrency_amount: '3f40ae65-9105-4ca9-bdf4-7d7e366a94dd',
    status: 'Completed',
    wallet_address: '1AYEQZ3eoLkm5ZQVZef7czQHjqkvauuJEH',
    date: '5/25/2021',
  },
  {
    id: '4c2c466c-16d6-4a29-9ff6-f84b7175611d',
    amount: 4402012.1,
    cryptocurrency_amount: '2bd7f9e0-3a92-41bf-9c5b-0e9caf48d412',
    status: 'Completed',
    wallet_address: '1LbUdXKMjP9cA289mcQkAyE7eP7Pmw46sq',
    date: '9/7/2020',
  },
  {
    id: 'd210f4a3-3cb4-4bb0-a678-ca0f03b7dada',
    amount: 46334002.0,
    cryptocurrency_amount: 'b9572d09-6acb-4599-96c7-2841f6205d6b',
    status: 'Completed',
    wallet_address: '1Q8vexJMRjtJcASQULdBSBcVAX9FXoZvwV',
    date: null,
  },
  {
    id: '633def07-6917-43dc-a105-9c273852a4f4',
    amount: 8296894.8,
    cryptocurrency_amount: 'c7075b74-664a-4d02-9ba3-cb3e34a79cf5',
    status: 'Completed',
    wallet_address: '1HYPKmWSghWgosujrgcCWJyTzHxDJ5PG5A',
    date: '10/23/2021',
  },
  {
    id: 'f9aa7cd5-cb2b-4596-ac65-f180992d601c',
    amount: 9591561.0,
    cryptocurrency_amount: 'c2756376-78fd-459e-b3cc-76acd292b9f2',
    status: 'Completed',
    wallet_address: '1GMY5tuBQXRhmGbsfMSeMfpdLpAn76uUW5',
    date: '5/6/2022',
  },
  {
    id: 'de8ac5dd-106c-4d4a-9a09-da850b655f7d',
    amount: 46481017.0,
    cryptocurrency_amount: '8d62e762-d5b4-43c8-a59b-30afc3559b6b',
    status: 'Completed',
    wallet_address: '16SNRJkZxusoeBnECpLUaGpHX6fbzEoDB9',
    date: '4/11/2021',
  },
  {
    id: '67f50cd8-6e46-4a8b-b6de-aba00eeb9b10',
    amount: 27712354.0,
    cryptocurrency_amount: '820ed36f-a511-4356-aae1-eed123a21d85',
    status: 'Completed',
    wallet_address: '16Z4cfCdugjgqopktfGwinhDwHeYCzNHCs',
    date: '3/7/2021',
  },
  {
    id: 'fc3418bf-4e1f-4433-ba69-911104ad7a1a',
    amount: 44823072.0,
    cryptocurrency_amount: 'efb5c1ce-afa7-45fc-bc6f-77aee63dd05f',
    status: 'Completed',
    wallet_address: '1MRKu8NrcratmFCLCDPyhsv1PghHoKy4vc',
    date: '10/8/2021',
  },
  {
    id: '9884dba9-4ff2-4fc3-89f5-61ef096757a5',
    amount: 8452429.0,
    cryptocurrency_amount: 'ff427330-9495-4fb0-a696-077210042265',
    status: 'Completed',
    wallet_address: '1CREcHMrZqkbHttiTr2pMsZGrEQ5HrLDkU',
    date: '10/9/2021',
  },
  {
    id: '343c5d02-a7b1-4a43-a908-57170cfd5da8',
    amount: 38828087.0,
    cryptocurrency_amount: '7249d7c9-d0ef-412b-9221-e1a83e578ae4',
    status: 'Completed',
    wallet_address: '15K8Ni7bDErzvqGfYg1DsU3nPwsBb7bfBK',
    date: '1/3/2022',
  },
  {
    id: '66ec1b17-456a-4139-b245-f753a0d6a18d',
    amount: 3148288.1,
    cryptocurrency_amount: '834f17f6-75d4-47ab-9d49-e5dca6c31822',
    status: 'Completed',
    wallet_address: '1Ckz7A6wVhTVFttohsDxnRfxxjYhcoR1gM',
    date: '12/2/2021',
  },
  {
    id: 'ef6c8e76-005d-47f8-a44c-8fff878221dc',
    amount: 16611181.0,
    cryptocurrency_amount: '9a6c0bbc-1a8b-4dfa-ab57-d3855542520a',
    status: 'Completed',
    wallet_address: '1C5LXwojCswLEpTpUd71nF6HHeTJEj1h6q',
    date: '11/21/2021',
  },
  {
    id: '9db49492-6938-4539-bbf4-bcb28148ef13',
    amount: 49222986.0,
    cryptocurrency_amount: '23b9cbda-8ad0-4722-ad41-a4ae69e77a85',
    status: 'Canceled',
    wallet_address: '1Kr5vJBHYN2Vtoai4PVxKAwpUeYraVMDZC',
    date: '11/17/2021',
  },
  {
    id: 'f537780c-a246-4dbb-98bb-b0bdf0419715',
    amount: 27844927.0,
    cryptocurrency_amount: '2b9dc9ad-ac62-4753-94f9-69dc88cf7674',
    status: 'Canceled',
    wallet_address: '1NiGcA3SnLxZuEVwqnzuGzL68nEdvPoMTH',
    date: '3/28/2021',
  },
  {
    id: '56b1e99f-020b-491e-82b8-f14b22abaf8e',
    amount: 31226162.0,
    cryptocurrency_amount: '442ec388-21fe-4984-9129-d6102d3e27e5',
    status: 'Canceled',
    wallet_address: '19xqf66azKsQJYAhiPGeTJZbfopvnie6TD',
    date: null,
  },
  {
    id: '0ddb644a-2f0a-4e20-8200-74b0cd8f1ee6',
    amount: 647285.0,
    cryptocurrency_amount: '136cc1ea-291a-438c-9e09-c58f9e3091f8',
    status: 'Completed',
    wallet_address: '1LThn7WdzcUYULXEtssUr2RS6GEzP4pfXV',
    date: '3/1/2021',
  },
  {
    id: 'c529ce78-3111-476f-b589-dbdbebd5cad9',
    amount: 43391569.0,
    cryptocurrency_amount: '93c23544-2c0c-4d95-bbee-d69b54c86a46',
    status: 'Completed',
    wallet_address: '1g8hsGXAmDx1x3EPVHc4E1YZ7wx6JYHx7',
    date: '6/22/2022',
  },
  {
    id: '0b3acb80-b280-4726-829e-d4a1d402b733',
    amount: 32203245.0,
    cryptocurrency_amount: 'bdb642ff-85bb-48dc-8559-59e2b681a2ac',
    status: 'Canceled',
    wallet_address: '1HUBZoCWdtWBE8Jmh2hFBPbSMZvngM2jVX',
    date: '4/6/2021',
  },
];

function PanelContentTableWithdrawalsDetail() {
  return (
    <div className={styles.panelContentTablePaymentsTabTableWallet}>
      <div className={styles.panelContentTablePaymentsTabContainer}>
        {tableHead.map((item) => (
          <div
            className={`${styles.panelContentTablePaymentsTabTableHead}${
              item.item === 'Cryptocurrency Amount'
              || item.item === 'Wallet address'
                ? styles.wl : styles.ws
            }`}
            key={item.item}
          >
            {item.item}
          </div>
        ))}
      </div>
      <div className={styles.panelContentTablePaymentsContentContainer}>
        {mockTableData.map((item) => {
          Counter.item += 1;
          return (
            <div
              className={`
              ${styles.panelContentTablePaymentsContentRow}
              ${Counter.item % 2 === 0 ? styles.darkBg : ''}`}
              key={Math.random()}
            >
              <div className={`
                ${styles.panelContentTablePaymentsContent}
                ${styles.ws}`}
              >
                {item.id}
              </div>
              <div className={`
                ${styles.panelContentTablePaymentsContent}
                ${styles.ws}`}
              >
                {item.amount}
              </div>
              <div className={`
                ${styles.panelContentTablePaymentsContent}
                ${styles.wl}`}
              >
                {item.cryptocurrency_amount}
              </div>
              <div className={`
                ${styles.panelContentTablePaymentsContent}
                ${styles.ws}
                ${item.status === 'Completed' ? styles.completed : styles.canceled}`}
              >
                {item.status}
              </div>
              <div className={`
                ${styles.panelContentTablePaymentsContent}
                ${styles.wl}`}
              >
                {item.wallet_address}
              </div>
              <div className={`
                ${styles.panelContentTablePaymentsContent}
                ${styles.ws}`}
              >
                {item.date}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function PanelContentTableWithdrawalsTab() {
  return (
    <>
      <div className={styles.panelContentTableFilter}>
        <div className={styles.panelContentTableFilterForm}>
          <SearchBox />
        </div>
      </div>
      <PanelContentTableWithdrawalsDetail />
    </>
  );
}
