require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.20",
  networks: {
    ganache: {
      url: "http://127.0.0.1:7545",
      accounts: ["0x9a9a2dbfa930e37848b814a6edcbf22207eb86b251a18a06cb35a3c87563ac96"]
    }
  }
};
