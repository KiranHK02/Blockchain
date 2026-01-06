async function main() {
  const DecenDonate = await ethers.getContractFactory("DecenDonate");
  const donation = await DecenDonate.deploy();
  await donation.deployed();

  console.log("✅ DecenDonate contract deployed to:", donation.address);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
