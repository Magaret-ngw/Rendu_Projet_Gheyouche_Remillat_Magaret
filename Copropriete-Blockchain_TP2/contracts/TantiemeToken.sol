// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import '@openzeppelin/contracts/token/ERC20/ERC20.sol';
import './Registry.sol';
contract TantiemeToken is ERC20 {
    Registry public immutable registry;
    address public voting;
    mapping(address=>bool) public minted;
    constructor(Registry r) ERC20('Tantieme','TANT') { registry=r; }
    modifier syndic(){require(registry.hasRole(registry.SYNDIC_ROLE(),msg.sender),'Not syndic');_;}
    function decimals() public pure override returns(uint8){return 0;}
    function setVoting(address v) external syndic {require(voting==address(0) && v.code.length>0,'Invalid voting'); voting=v;}
    function mint(address wallet) external syndic {require(registry.frozen() && registry.eligible(wallet) && !minted[wallet],'Invalid mint'); minted[wallet]=true; _mint(wallet,registry.tantiemes(wallet));}
    function _update(address from,address to,uint256 amount) internal override {
        if(from==address(0)){require(registry.eligible(to),'Not eligible');}
        else {require(msg.sender==voting && ((to==voting && registry.eligible(from)) || (from==voting && registry.tantiemes(to)>0)),'Restricted transfer');}
        super._update(from,to,amount);
    }
}
