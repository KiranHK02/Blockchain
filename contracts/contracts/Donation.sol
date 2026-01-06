// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title DecenDonate
 * @dev Blockchain-based donation platform for transparent charitable giving
 */
contract DecenDonate {
    address public owner;
    
    struct NGO {
        string govtId;
        string name;
        string email;
        string description;
        address walletAddress;
        bool isVerified;
        uint256 verificationDate;
    }
    
    struct DonationRequest {
        uint256 id;
        string govtId;
        string title;
        string description;
        uint256 goalAmount;
        uint256 collectedAmount;
        bool isActive;
        address ngoWallet;
    }
    
    // Mappings
    mapping(string => NGO) public ngos;
    mapping(uint256 => DonationRequest) public donationRequests;
    mapping(uint256 => mapping(address => uint256)) public donations;
    
    // Counters
    uint256 public requestCounter;
    string[] public allNgoIds;
    
    // Events
    event NGOVerified(string govtId, address walletAddress, uint256 timestamp);
    event DonationRequestCreated(uint256 requestId, string govtId, string title, uint256 goalAmount);
    event DonationMade(uint256 requestId, address donor, uint256 amount, uint256 timestamp);
    event FundsWithdrawn(uint256 requestId, address ngoWallet, uint256 amount);
    
    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only contract owner can perform this action");
        _;
    }
    
    modifier onlyVerifiedNGO(string memory _govtId) {
        require(ngos[_govtId].isVerified, "NGO is not verified");
        _;
    }
    
    constructor() {
        owner = msg.sender;
        requestCounter = 0;
    }
    
    /**
     * @dev Verify an NGO on the blockchain
     */
    function verifyNGO(
        string memory _govtId, 
        address _walletAddress
    ) external onlyOwner {
        require(!ngos[_govtId].isVerified, "NGO already verified");
        
        ngos[_govtId] = NGO({
            govtId: _govtId,
            name: "",
            email: "",
            description: "",
            walletAddress: _walletAddress,
            isVerified: true,
            verificationDate: block.timestamp
        });
        
        allNgoIds.push(_govtId);
        emit NGOVerified(_govtId, _walletAddress, block.timestamp);
    }
    
    /**
     * @dev Check if an NGO is verified
     */
    function isNgoVerified(string memory _govtId) external view returns (bool) {
        return ngos[_govtId].isVerified;
    }
    
    /**
     * @dev Create a donation request (only verified NGOs)
     */
    function createDonationRequest(
        string memory _govtId,
        string memory _title,
        string memory _description,
        uint256 _goalAmount
    ) external onlyVerifiedNGO(_govtId) returns (uint256) {
        require(_goalAmount > 0, "Goal amount must be greater than 0");
        
        requestCounter++;
        
        donationRequests[requestCounter] = DonationRequest({
            id: requestCounter,
            govtId: _govtId,
            title: _title,
            description: _description,
            goalAmount: _goalAmount,
            collectedAmount: 0,
            isActive: true,
            ngoWallet: ngos[_govtId].walletAddress
        });
        
        emit DonationRequestCreated(requestCounter, _govtId, _title, _goalAmount);
        return requestCounter;
    }
    
    /**
     * @dev Make a donation to a request
     */
    function donate(uint256 _requestId) external payable {
        require(_requestId > 0 && _requestId <= requestCounter, "Invalid request ID");
        require(msg.value > 0, "Donation amount must be greater than 0");
        require(donationRequests[_requestId].isActive, "Donation request is not active");
        
        DonationRequest storage request = donationRequests[_requestId];
        request.collectedAmount += msg.value;
        donations[_requestId][msg.sender] += msg.value;
        
        emit DonationMade(_requestId, msg.sender, msg.value, block.timestamp);
    }
    
    /**
     * @dev Get total donations for a request
     */
    function getTotalDonations(uint256 _requestId) external view returns (uint256) {
        require(_requestId > 0 && _requestId <= requestCounter, "Invalid request ID");
        return donationRequests[_requestId].collectedAmount;
    }
    
    /**
     * @dev Withdraw funds by NGO (only when goal is reached)
     */
    function withdrawFunds(uint256 _requestId) external {
        require(_requestId > 0 && _requestId <= requestCounter, "Invalid request ID");
        
        DonationRequest storage request = donationRequests[_requestId];
        require(request.ngoWallet == msg.sender, "Only NGO can withdraw funds");
        require(request.collectedAmount >= request.goalAmount, "Goal not reached");
        require(request.collectedAmount > 0, "No funds to withdraw");
        
        uint256 amount = request.collectedAmount;
        request.collectedAmount = 0;
        request.isActive = false;
        
        payable(msg.sender).transfer(amount);
        emit FundsWithdrawn(_requestId, msg.sender, amount);
    }
    
    /**
     * @dev Get contract balance
     */
    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
    
    /**
     * @dev Get all NGO IDs (for frontend)
     */
    function getAllNGOs() external view returns (string[] memory) {
        return allNgoIds;
    }
    
    /**
     * @dev Transfer ownership (only owner)
     */
    function transferOwnership(address _newOwner) external onlyOwner {
        require(_newOwner != address(0), "New owner cannot be zero address");
        owner = _newOwner;
    }
}