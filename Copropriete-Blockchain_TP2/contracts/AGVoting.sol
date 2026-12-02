// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import '@openzeppelin/contracts/utils/ReentrancyGuard.sol';
import '@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol';
import './TantiemeToken.sol';
contract AGVoting is ReentrancyGuard {
    using SafeERC20 for IERC20;
    Registry public immutable registry;
    TantiemeToken public immutable token;
    string public registrationNumber; string public propertyAddress; string public agReference;
    enum Choice { Pour, Contre, Abstention }
    enum Majority { Simple, Absolute, TwoThirds, Unanimity }
    enum State { EnCours, Approuvee, Rejetee, Cloturee }
    struct Resolution { string title; Majority majority; State state; uint256 yes; uint256 no; uint256 abstain; bool approved; }
    Resolution[] public resolutions;
    mapping(uint256=>mapping(address=>address)) public mandate;
    mapping(uint256=>mapping(address=>bool)) public voted;
    mapping(uint256=>mapping(address=>uint256)) public deposited;
    mapping(uint256=>address[]) private voters;
    event ResolutionCreated(uint256 indexed id,string title);
    event MandateChanged(uint256 indexed id,address indexed owner,address delegate);
    event VoteCast(uint256 indexed id,address indexed owner,address indexed actor,Choice choice,uint256 weight);
    event StateChanged(uint256 indexed id,State state,bool approved);
    event Refunded(uint256 indexed id,address indexed owner,uint256 weight);
    constructor(Registry r,TantiemeToken t,string memory number,string memory location,string memory reference_) {registry=r;token=t;registrationNumber=number;propertyAddress=location;agReference=reference_;}
    modifier syndic(){require(registry.hasRole(registry.SYNDIC_ROLE(),msg.sender),'Not syndic');_;}
    modifier open(uint256 id){require(id<resolutions.length && resolutions[id].state==State.EnCours,'Not open');_;}
    function createResolution(string calldata title,Majority majority) external syndic {
        require(registry.frozen() && token.totalSupply()==registry.totalTantiemes() && token.voting()==address(this),'Setup incomplete');
        require(resolutions.length==0 || resolutions[resolutions.length-1].state==State.Cloturee,'Previous resolution active');
        resolutions.push(Resolution(title,majority,State.EnCours,0,0,0,false)); emit ResolutionCreated(resolutions.length-1,title);
    }
    function setMandate(uint256 id,address delegate) external open(id){require(registry.eligible(msg.sender) && !voted[id][msg.sender],'Not eligible'); require(delegate==address(0) || (delegate!=msg.sender && registry.eligible(delegate)),'Invalid delegate'); mandate[id][msg.sender]=delegate; emit MandateChanged(id,msg.sender,delegate);}
    function vote(uint256 id,address owner,Choice choice) external open(id) nonReentrant {
        require(registry.eligible(owner) && registry.eligible(msg.sender) && !voted[id][owner],'Invalid voter');
        address delegate=mandate[id][owner]; require(delegate==address(0)?msg.sender==owner:msg.sender==delegate,'Not authorized');
        uint256 weight=registry.tantiemes(owner); voted[id][owner]=true; deposited[id][owner]=weight; voters[id].push(owner);
        Resolution storage r=resolutions[id]; if(choice==Choice.Pour)r.yes+=weight;else if(choice==Choice.Contre)r.no+=weight;else r.abstain+=weight;
        IERC20(address(token)).safeTransferFrom(owner,address(this),weight); emit VoteCast(id,owner,msg.sender,choice,weight);
    }
    function finalize(uint256 id) external syndic open(id){Resolution storage r=resolutions[id]; uint256 total=registry.totalTantiemes();
        if(r.majority==Majority.Simple)r.approved=r.yes>r.no;else if(r.majority==Majority.Absolute)r.approved=r.yes*2>total;else if(r.majority==Majority.TwoThirds)r.approved=r.yes*3>=total*2;else r.approved=r.yes==total;
        r.state=r.approved?State.Approuvee:State.Rejetee;emit StateChanged(id,r.state,r.approved);
    }
    function close(uint256 id) external syndic nonReentrant {Resolution storage r=resolutions[id];require(r.state==State.Approuvee || r.state==State.Rejetee,'Not finalized');r.state=State.Cloturee;
        for(uint256 i=0;i<voters[id].length;i++){address wallet=voters[id][i];uint256 weight=deposited[id][wallet];deposited[id][wallet]=0;IERC20(address(token)).safeTransfer(wallet,weight);emit Refunded(id,wallet,weight);}emit StateChanged(id,r.state,r.approved);
    }
    function resolutionCount() external view returns(uint256){return resolutions.length;}
}
