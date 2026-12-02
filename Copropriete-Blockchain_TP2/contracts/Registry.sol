// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import '@openzeppelin/contracts/access/AccessControl.sol';
import '@openzeppelin/contracts/access/Ownable.sol';
contract Registry is AccessControl, Ownable {
    bytes32 public constant SYNDIC_ROLE = keccak256('SYNDIC_ROLE');
    bytes32 public constant COPROPRIETAIRE_ROLE = keccak256('COPROPRIETAIRE_ROLE');
    mapping(address => uint256) public tantiemes;
    uint256 public totalTantiemes;
    uint256 public count;
    bool public frozen;
    event Registered(address indexed wallet,uint256 weight);
    constructor() Ownable(msg.sender) { _grantRole(DEFAULT_ADMIN_ROLE,msg.sender); _grantRole(SYNDIC_ROLE,msg.sender); }
    function register(address wallet,uint256 weight) external onlyRole(SYNDIC_ROLE) {
        require(!frozen && wallet!=address(0) && weight>0 && tantiemes[wallet]==0 && count<20,'Invalid registration');
        tantiemes[wallet]=weight; totalTantiemes+=weight; count++; _grantRole(COPROPRIETAIRE_ROLE,wallet); emit Registered(wallet,weight);
    }
    function freeze() external onlyRole(SYNDIC_ROLE) { require(count==20 && totalTantiemes==3600,'Incomplete registry'); frozen=true; }
    function eligible(address wallet) external view returns(bool) { return tantiemes[wallet]>0 && hasRole(COPROPRIETAIRE_ROLE,wallet); }
    function transferOwnership(address next) public override onlyOwner {
        address old=owner(); super.transferOwnership(next); _grantRole(DEFAULT_ADMIN_ROLE,next); _grantRole(SYNDIC_ROLE,next); _revokeRole(DEFAULT_ADMIN_ROLE,old); _revokeRole(SYNDIC_ROLE,old);
    }
    function renounceOwnership() public override onlyOwner { revert('Disabled'); }
}
