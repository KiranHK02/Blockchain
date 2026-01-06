// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract DecenDonate {
    struct DonationRequest {
        uint256 id;
        string govtId;
        string title;
        string description;
        uint256 goalAmount;
        uint256 collectedAmount;
        bool isActive;
        address ngoWallet;
        uint256 createdAt;
    }
    
    struct Donation {
        uint256 requestId;
        address donor;
        uint256 amount;
        uint256 timestamp;
        string message;
    }
    
    mapping(string => address) public verifiedNGOs;
    mapping(uint256 => DonationRequest) public donationRequests;
    mapping(uint256 => Donation[]) public requestDonations;
    
    uint256 public requestCounter;
    address public owner;
    
    event NGOVerified(string govtId, address wallet);
    event DonationRequestCreated(uint256 requestId, string govtId, string title, uint256 goalAmount);
    event DonationReceived(uint256 requestId, address donor, uint256 amount, string message);
    event FundsWithdrawn(uint256 requestId, address ngo, uint256 amount);
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }
    
    modifier onlyVerifiedNGO(string memory govtId) {
        require(verifiedNGOs[govtId] == msg.sender, "NGO not verified or wallet mismatch");
        _;
    }
    
    modifier validRequest(uint256 requestId) {
        require(donationRequests[requestId].id != 0, "Request does not exist");
        _;
    }
    
    constructor() {
        owner = msg.sender;
    }
    
    function verifyNGO(string memory govtId, address wallet) public onlyOwner {
        verifiedNGOs[govtId] = wallet;
        emit NGOVerified(govtId, wallet);
    }
    
    function createDonationRequest(
        string memory govtId,
        string memory title,
        string memory description,
        uint256 goalAmount
    ) public onlyVerifiedNGO(govtId) returns (uint256) {
        requestCounter++;
        
        donationRequests[requestCounter] = DonationRequest(
            requestCounter,
            govtId,
            title,
            description,
            goalAmount,
            0,
            true,
            msg.sender,
            block.timestamp
        );
        
        emit DonationRequestCreated(requestCounter, govtId, title, goalAmount);
        return requestCounter;
    }
    
    function withdrawFunds(uint256 requestId) public validRequest(requestId) {
        DonationRequest storage request = donationRequests[requestId];
        
        require(msg.sender == request.ngoWallet, "Only NGO can withdraw funds");
        require(request.collectedAmount > 0, "No funds to withdraw");
        require(request.isActive, "Request is not active");
        
        uint256 amount = request.collectedAmount;
        request.collectedAmount = 0;
        
        payable(msg.sender).transfer(amount);
        emit FundsWithdrawn(requestId, msg.sender, amount);
    }
    
    function donate(uint256 requestId, string memory message) public payable validRequest(requestId) {
        DonationRequest storage request = donationRequests[requestId];
        
        require(request.isActive, "Request is not active");
        require(msg.value > 0, "Donation amount must be greater than 0");
        
        request.collectedAmount += msg.value;
        
        requestDonations[requestId].push(Donation(
            requestId,
            msg.sender,
            msg.value,
            block.timestamp,
            message
        ));
        
        emit DonationReceived(requestId, msg.sender, msg.value, message);
    }
    
    function getRequestDetails(uint256 requestId) public view validRequest(requestId) returns (DonationRequest memory) {
        return donationRequests[requestId];
    }
    
    function getRequestDonations(uint256 requestId) public view validRequest(requestId) returns (Donation[] memory) {
        return requestDonations[requestId];
    }
    
    function isNgoVerified(string memory govtId) public view returns (bool) {
        return verifiedNGOs[govtId] != address(0);
    }
    
    function getNgoWallet(string memory govtId) public view returns (address) {
        return verifiedNGOs[govtId];
    }
    
    function getTotalRequests() public view returns (uint256) {
        return requestCounter;
    }
}