
(async () => {
    try {
        const provider = new ethers.providers.Web3Provider(
            web3.currentProvider
        );

        const accounts = await provider.listAccounts();
        const signer = provider.getSigner(0);

        const registry = new ethers.Contract(
            "0xd9145CCE52D386f254917e481eB44e9943F39138".toLowerCase(),
            [
                "function register(address wallet, uint256 weight)",
                "function tantiemes(address wallet) view returns (uint256)",
                "function count() view returns (uint256)",
                "function totalTantiemes() view returns (uint256)",
                "function frozen() view returns (bool)"
            ],
            signer
        );

        console.log("Comptes disponibles :", accounts.length);

        const remaining = {100: 5, 160: 5, 200: 5, 260: 5};
        const available = [];
        let existing = 0;

        if (await registry.frozen()) {
            throw new Error("Registre deja verrouille");
        }

        for (const wallet of accounts) {
            const weight = Number(
                (await registry.tantiemes(wallet)).toString()
            );

            if (weight > 0) {
                if (!remaining[weight]) {
                    throw new Error("Repartition incompatible");
                }

                remaining[weight]--;
                existing++;

                console.log("Deja inscrit :", wallet, weight);

            } else if (wallet !== accounts[0]) {
                available.push(wallet);
            }
        }

        const count = Number(
            (await registry.count()).toString()
        );

        if (existing !== count) {
            throw new Error("Coproprietaire introuvable");
        }

        if (available.length < 20 - count) {
            throw new Error("Pas assez de comptes Remix");
        }

        for (const weight of [100, 160, 200, 260]) {
            for (let i = 0; i < remaining[weight]; i++) {
                const wallet = available.shift();

                const tx = await registry.register(
                    wallet, weight,
                    { gasLimit: 300000 }
                );

                await tx.wait();

                console.log("Inscription OK :", wallet, weight);
            }
        }

        console.log("Coproprietaires :",
            (await registry.count()).toString());

        console.log("Total tantiemes :",
            (await registry.totalTantiemes()).toString());

    } catch (error) {
        console.error(error.message);
    }
})();
