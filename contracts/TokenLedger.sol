//SPDX-License-Identifier: Unlicense
pragma solidity ^0.8.0;

// On-chain counterpart of server/utils/tokenLedger.js. The API integrated
// into this project runs the same mint/transfer/balanceOf logic off-chain
// so the demo works without a wallet, RPC endpoint, or gas - this contract
// documents what that simulation would look like deployed for real.
contract TokenLedger {
    string public name = "RentVerse Token";
    string public symbol = "RVT";
    uint256 public totalSupply;

    mapping(address => uint256) public balanceOf;

    event Mint(address indexed to, uint256 amount);
    event Transfer(address indexed from, address indexed to, uint256 amount);

    function mint(address to, uint256 amount) public {
        require(to != address(0), "Invalid address");
        require(amount > 0, "Amount must be positive");

        balanceOf[to] += amount;
        totalSupply += amount;

        emit Mint(to, amount);
    }

    function transfer(address to, uint256 amount) public returns (bool) {
        require(to != address(0), "Invalid address");
        require(amount > 0, "Amount must be positive");
        require(balanceOf[msg.sender] >= amount, "Insufficient balance");

        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;

        emit Transfer(msg.sender, to, amount);
        return true;
    }
}
