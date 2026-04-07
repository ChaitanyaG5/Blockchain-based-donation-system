// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract Donation {
    event DonationReceived(address indexed donor, address indexed ngo, uint256 amount);

    // This function allows a donor to send ETH directly to an NGO
    function donate(address payable _ngo) public payable {
        require(msg.value > 0, "Donation amount must be greater than 0");
        require(_ngo != address(0), "Invalid NGO address");

        // Transfer funds directly to the NGO
        (bool success, ) = _ngo.call{value: msg.value}("");
        require(success, "Transfer to NGO failed");

        // Emit an event for tracking on the blockchain
        emit DonationReceived(msg.sender, _ngo, msg.value);
    }
}
