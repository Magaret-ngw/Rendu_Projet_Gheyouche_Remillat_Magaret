
import { ethers } from "../node_modules/ethers/dist/ethers.min.js";

// Connexion à la blockchain locale
const provider = new ethers.JsonRpcProvider(
    "http://127.0.0.1:8545"
);

// Adresses des smart contracts
const addresses = {
    registry: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    token: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
    voting: "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"
};

// Interfaces des smart contracts
const registryABI = [
    "function count() view returns (uint256)",
    "function totalTantiemes() view returns (uint256)",
    "function tantiemes(address) view returns (uint256)",
    "function eligible(address) view returns (bool)",
    "function frozen() view returns (bool)",
    "function SYNDIC_ROLE() view returns (bytes32)",
    "function hasRole(bytes32,address) view returns (bool)"
];

const tokenABI = [
    "function totalSupply() view returns (uint256)",
    "function balanceOf(address) view returns (uint256)",
    "function approve(address,uint256) returns (bool)"
];

const votingABI = [
    "function resolutionCount() view returns (uint256)",
    "function createResolution(string,uint8)",
    "function resolutions(uint256) view returns (string title,uint8 majority,uint8 state,uint256 yes,uint256 no,uint256 abstain,bool approved)",
    "function vote(uint256,address,uint8)",
    "function finalize(uint256)",
    "function close(uint256)",
    "function voted(uint256,address) view returns (bool)",
    "function deposited(uint256,address) view returns (uint256)"
];

const registry = new ethers.Contract(
    addresses.registry, registryABI, provider
);

const token = new ethers.Contract(
    addresses.token, tokenABI, provider
);

const voting = new ethers.Contract(
    addresses.voting, votingABI, provider
);

let signer;
let wallet;
let isSyndic = false;
let isOwner = false;
let busy = false;

const $ = id => document.getElementById(id);

const majorities = [
    "Majorité simple",
    "Majorité absolue",
    "Deux tiers des tantièmes",
    "Unanimité"
];

const states = [
    "En cours",
    "Approuvée",
    "Rejetée",
    "Clôturée"
];

// Affichage des messages
function message(text, error = false) {
    $("message").textContent = text;
    $("message").style.color = error
        ? "#f87171"
        : "#86efac";
}

// Gestion des transactions
async function execute(action) {
    if (busy) return;

    busy = true;

    try {
        message("Transaction en cours...");
        await action();
        await refresh();
        message("Transaction confirmée sur la blockchain !");
    } catch (error) {
        message(
            error.reason ||
            error.shortMessage ||
            error.message,
            true
        );
    } finally {
        busy = false;
    }
}

// Initialisation de l'application
async function init() {
    try {
        for (const address of Object.values(addresses)) {
            if (await provider.getCode(address) === "0x") {
                throw new Error("Contrat non déployé : " + address);
            }
        }

        const accounts = await provider.listAccounts();

        $("account").innerHTML = "";

        for (let i = 0; i < Math.min(accounts.length, 21); i++) {
            const option = document.createElement("option");

            option.value = accounts[i].address;

            option.textContent = i === 0
                ? "Compte 0 — Syndic"
                : `Compte ${i} — Copropriétaire`;

            $("account").appendChild(option);
        }

        $("owners").textContent = String(
            await registry.count()
        );

        $("supply").textContent = String(
            await registry.totalTantiemes()
        );

        $("status").textContent = "Blockchain active";
        $("syndic").hidden = true;

        // Ajouter la quatrième majorité du contrat
        const option = document.createElement("option");
        option.value = "3";
        option.textContent = "Unanimité";
        $("majority").appendChild(option);

        $("majority").options[2].textContent =
            "Deux tiers des tantièmes (prototype)";

        await connect();

    } catch (error) {
        message("Connexion impossible : " + error.message, true);
        $("status").textContent = "Hors ligne";
    }
}

// Connexion d'un utilisateur
async function connect() {
    wallet = $("account").value;

    signer = await provider.getSigner(wallet);

    const syndicRole = await registry.SYNDIC_ROLE();

    isSyndic = await registry.hasRole(
        syndicRole, wallet
    );

    isOwner = await registry.eligible(wallet);

    $("wallet").textContent = wallet;

    $("role").textContent = isSyndic
        ? "Rôle : Syndic — Administrateur"
        : isOwner
            ? "Rôle : Copropriétaire"
            : "Rôle : Non autorisé";

    $("status").textContent = "Compte connecté";

    $("syndic").hidden = !isSyndic;

    await refresh();
}

// Actualisation des données
async function refresh() {
    $("balance").textContent = String(
        await token.balanceOf(wallet)
    );

    await displayResolutions();
}

// Création d'une résolution
async function createResolution() {
    const title = $("resolutionTitle").value.trim();
    const majority = Number($("majority").value);

    if (!title) {
        message("Veuillez saisir un intitulé.", true);
        return;
    }

    await execute(async () => {
        const tx = await voting.connect(signer)
            .createResolution(title, majority);

        await tx.wait();

        $("resolutionTitle").value = "";
    });
}

// Création d'un bouton
function addButton(container, label, action, css = "") {
    const button = document.createElement("button");

    button.textContent = label;
    button.className = css;
    button.onclick = action;

    container.appendChild(button);
}

// Affichage des résolutions
async function displayResolutions() {
    const list = $("resolutionList");
    list.innerHTML = "";

    const count = Number(await voting.resolutionCount());

    if (count === 0) {
        list.textContent = "Aucune résolution pour le moment.";
        return;
    }

    for (let id = 0; id < count; id++) {
        const r = await voting.resolutions(id);
        const state = Number(r.state);

        const card = document.createElement("div");
        card.className = "resolution";

        const title = document.createElement("h2");
        title.textContent = `Résolution ${id + 1} — ${r.title}`;
        card.appendChild(title);

        const info = document.createElement("p");

        info.textContent =
            `${majorities[Number(r.majority)]} | ${states[state]}`;

        card.appendChild(info);

        const results = document.createElement("div");

        results.innerHTML = `
            <div class="stats">
                <article>
                    <p>POUR</p>
                    <h2 style="color:#4ade80">${r.yes}</h2>
                </article>
                <article>
                    <p>CONTRE</p>
                    <h2 style="color:#f87171">${r.no}</h2>
                </article>
                <article>
                    <p>ABSTENTION</p>
                    <h2 style="color:#94a3b8">${r.abstain}</h2>
                </article>
            </div>
        `;

        card.appendChild(results);

        if (state === 0 && isOwner) {
            const alreadyVoted = await voting.voted(id, wallet);

            if (!alreadyVoted) {
                addButton(card, "Voter POUR",
                    () => castVote(id, 0), "pour");

                addButton(card, "Voter CONTRE",
                    () => castVote(id, 1), "contre");

                addButton(card, "S'abstenir",
                    () => castVote(id, 2), "abstention");
            } else {
                const p = document.createElement("p");

                p.textContent = "✓ Vous avez déjà voté.";

                card.appendChild(p);
            }
        }

        if (isOwner) {
            const locked = await voting.deposited(id, wallet);

            const p = document.createElement("p");
            p.textContent = `Mes jetons verrouillés : ${locked}`;
            card.appendChild(p);
        }

        if (isSyndic && state === 0) {
            addButton(card, "Finaliser le vote",
                () => finalizeResolution(id));
        }

        if (isSyndic && (state === 1 || state === 2)) {
            addButton(card, "Clôturer et restituer les jetons",
                () => closeResolution(id));
        }

        if (state === 3) {
            const result = document.createElement("p");

            result.textContent = r.approved
                ? "✓ Résolution adoptée — Jetons restitués"
                : "Résolution rejetée — Jetons restitués";

            result.style.color = r.approved
                ? "#4ade80"
                : "#f87171";

            card.appendChild(result);
        }

        list.appendChild(card);
    }
}

// Vote d'un copropriétaire
async function castVote(id, choice) {
    await execute(async () => {
        const weight = await registry.tantiemes(wallet);

        const approval = await token.connect(signer)
            .approve(addresses.voting, weight);

        await approval.wait();

        const tx = await voting.connect(signer)
            .vote(id, wallet, choice);

        await tx.wait();
    });
}

// Finalisation
async function finalizeResolution(id) {
    await execute(async () => {
        const tx = await voting.connect(signer).finalize(id);
        await tx.wait();
    });
}

// Clôture et restitution automatique
async function closeResolution(id) {
    await execute(async () => {
        const tx = await voting.connect(signer).close(id);
        await tx.wait();
    });
}

// Boutons de l'interface
$("connect").onclick = async () => {
    if (busy) return;
    try {
        await connect();
        message("Compte connecté.");
    } catch (error) {
        message(error.message, true);
    }
};

$("create").onclick = createResolution;

init();
