const recentFilesLimit = 3;
const previousDays = 7;
const dataMax = 100;
const dataMin = 0;

var getRndInteger = (min, max) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

var getRangeData = (previousDays) => {
  var _data = [];
  for (var i = 0; i < previousDays; i++) {
    _data.push(getRndInteger(dataMin, dataMax));
  }
  return _data;
};

const allFiles = [
  {
    id: "1",
    name: "general ledger - 2020",
    description: "This is general ledger file",
    ledgerType: "General Business",
    taxType: "1 Tax",
    color: "primary",
    active: true,
    favourite: false,
    chartType: "Line",
    dateCreated: "2020-08-02 13:20:00",
    lastUpdated: "2020-08-31 15:30:00",
    previousDays: previousDays,
    income: getRangeData(previousDays),
    expense: getRangeData(previousDays),
    netIncome: getRangeData(previousDays),
  },
  {
    id: "2",
    name: "truckers - 2019",
    description: "This is truckers ledger file",
    ledgerType: "Truckers",
    taxType: "1 Tax",
    color: "success",
    active: false,
    favourite: false,
    chartType: "Bar",
    dateCreated: "2020-08-02 13:20:00",
    lastUpdated: "2020-08-20 15:30:00",
    previousDays: previousDays,
    income: getRangeData(previousDays),
    expense: getRangeData(previousDays),
    netIncome: getRangeData(previousDays),
  },
  {
    id: "3",
    name: "freelancers - 2019",
    description: "This is freelancers ledger file",
    ledgerType: "Freelancers",
    taxType: "1 Tax",
    color: "info",
    active: false,
    favourite: true,
    chartType: "Line",
    dateCreated: "2020-08-02 13:20:00",
    lastUpdated: "2020-08-28 15:30:00",
    previousDays: previousDays,
    income: getRangeData(previousDays),
    expense: getRangeData(previousDays),
    netIncome: getRangeData(previousDays),
  },
  {
    id: "4",
    name: "Real Estate - 2019",
    description: "This is Real Estate ledger file",
    ledgerType: "Real Estate",
    taxType: "1 Tax",
    color: "danger",
    active: false,
    favourite: false,
    chartType: "Line",
    dateCreated: "2020-08-02 13:20:00",
    lastUpdated: "2020-08-12 15:30:00",
    previousDays: previousDays,
    income: getRangeData(previousDays),
    expense: getRangeData(previousDays),
    netIncome: getRangeData(previousDays),
  },
  {
    id: "5",
    name: "Landlords - 2019",
    description: "This is Landlords ledger file",
    ledgerType: "Landlords",
    taxType: "1 Tax",
    color: "warning",
    active: false,
    favourite: true,
    chartType: "Bar",
    dateCreated: "2020-08-02 13:20:00",
    lastUpdated: "2020-08-12 15:30:00",
    previousDays: previousDays,
    income: getRangeData(previousDays),
    expense: getRangeData(previousDays),
    netIncome: getRangeData(previousDays),
  },
];
module.exports = {
  allFiles,
  dataMax,
  dataMin,
  recentFilesLimit,
};
