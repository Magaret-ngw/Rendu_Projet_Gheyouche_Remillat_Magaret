
(async () => {
    try {
        const provider = new ethers.providers.Web3Provider(
            web3.currentProvider
        );

        const accounts = await provider.listAccounts();
        const signer = provider.getSigner(0);

        const registry = new ethers.Contract(
            "0xd9145cce52d386f254917e481eb44e9943f39138",
            [
                "function tantiemes(address) view returns (uint256)",
                "function count() view returns (uint256)",
                "function totalTantiemes() view returns (uint256)",
                "function frozen() view returns (bool)"
            ],
            signer
        );

        const token = new ethers.Contract(
            "0xd8b934580fcE35a11B58C6D73aDeE468a2833fa8",
            [
                "function mint(address wallet)",
                "function minted(address) view returns (bool)",
                "function balanceOf(address) view returns (uint256)",
                "function totalSupply() view returns (uint256)",
                "function voting() view returns (address)"
            ],
            signer
        );

        if (!(await registry.frozen())) {
            throw new Error("Registre non verrouille");
        }

        if (Number(await registry.count()) !== 20 ||
            Number(await registry.totalTantiemes()) !== 3600) {
            throw new Error("Registre incomplet");
        }

        if ((await token.voting()).toLowerCase() !==
            "0xf8e81d47203a594245e36c48e151709f0c19fbe8") {
            throw new Error("Liaison voting incorrecte");
        }

        const owners = [];

        for (const wallet of accounts) {
            const weight = Number(
                await registry.tantiemes(wallet)
            );

            if (weight > 0) {
                owners.push({ wallet, weight });
            }
        }

        if (owners.length !== 20) {
            throw new Error("Coproprietaires manquants");
        }

        for (const { wallet, weight } of owners) {

            if (!(await token.minted(wallet))) {
                const tx = await token.mint(wallet);
                await tx.wait();
            }

            const balance = await token.balanceOf(wallet);

            console.log(
                "Wallet :", wallet,
                "| Tantiemes :", weight,
                "| Solde :", balance.toString()
            );
        }

        console.log("======================");
        console.log("Total jetons distribues :",
            (await token.totalSupply()).toString());
        console.log("======================");

    } catch (error) {
        console.error(error.message);
    }
})();
