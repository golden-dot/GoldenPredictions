// 1. CONFIGURATION
const BRADBURY_RPC = "https://rpc.bradbury.genlayer.com";
const contractAddress = "0xCc81F82e3c1c00c60729Fb8c9519F295fB817A73"; 
let client;
let userAccount;

// 2. INITIALIZATION
async function init() {
    const lib = window.genlayer;
    if (!lib) {
        console.error("❌ GenLayer Library not found. Check your index.html script tag.");
        return;
    }

    // Check if a wallet already exists in this browser
    const savedKey = localStorage.getItem('golden_predictions_key');

    if (savedKey) {
        try {
            // Reconstruct account from saved key
            userAccount = lib.createAccount(savedKey);
            
            // Connect to the Public Bradbury Testnet
            client = lib.createClient({
                endpoint: BRADBURY_RPC,
                account: userAccount
            });

            // Update UI with the existing wallet
            document.getElementById('user-address-display').innerText = `Wallet: ${userAccount.address}`;
            const createBtn = document.getElementById('create-wallet-btn');
            if (createBtn) createBtn.style.display = 'none'; 
            
            const dot = document.querySelector('.status-dot');
            if (dot) {
                dot.style.background = "#10b981";
                dot.style.boxShadow = "0 0 10px #10b981";
            }
            
            document.getElementById('balance-display').innerText = "Connected";
            updateBalance();
            
            console.log("🌍 Connected to Bradbury Testnet:", userAccount.address);
        } catch (e) {
            console.error("❌ Testnet Connection Failed:", e);
            document.getElementById('balance-display').innerText = "Connection Error";
        }
    } else {
        console.log("ℹ️ No wallet found. User needs to create one.");
        document.getElementById('balance-display').innerText = "No Wallet";
    }
}

async function updateBalance() {
    if (!client || !userAccount) return;
    try {
        const balanceWei = await client.getBalance(userAccount.address);
        const balanceGen = (Number(balanceWei) / 1e18).toFixed(2); 
        document.getElementById('balance-display').innerText = `${balanceGen} GEN`;
    } catch (e) {
        console.log("Balance fetch pending...");
    }
}

// 3. WALLET MANAGEMENT
function createNewWallet() {
    const lib = window.genlayer;
    if (!lib) return alert("GenLayer not loaded.");
    
    const newAccount = lib.createAccount(); 
    localStorage.setItem('golden_predictions_key', newAccount.privateKey);
    
    alert(`New Wallet Created!\nAddress: ${newAccount.address}\nPage will reload to connect.`);
    location.reload();
}

function logout() {
    if (confirm("Delete wallet from this browser? Make sure you backed up your key!")) {
        localStorage.removeItem('golden_predictions_key');
        location.reload();
    }
}

function downloadKey() {
    const key = localStorage.getItem('golden_predictions_key');
    if (!key) return alert("No wallet found to backup!");

    const blob = new Blob([`GOLDEN PREDICTIONS PRIVATE KEY: ${key}`], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Golden_Wallet_Backup.txt';
    a.click();
}

// 4. TRANSACTION LOGIC
async function placeBet() {
    if (!client) return alert("Please create a wallet and connect first!");

    const eventDesc = document.getElementById('event-desc').value;
    const sourceUrl = document.getElementById('source-url').value;

    if (!eventDesc || !sourceUrl) return alert("Please fill in both fields!");

    try {
        const tx = await client.writeContract({
            address: contractAddress,
            functionName: 'resolve_with_ai', 
            args: [eventDesc, sourceUrl, userAccount.address, "0x0000000000000000000000000000000000000000"]
        });

        alert("🚀 Prediction Sent to Bradbury!\nHash: " + tx);

        const list = document.getElementById('bet-list');
        const newBet = document.createElement('div');
        newBet.innerHTML = `
            <div style="border-left: 4px solid #fbbf24; padding: 10px; margin-bottom: 10px; background: rgba(0,0,0,0.2); border-radius: 4px;">
                <p style="font-size: 0.8rem; color: #94a3b8;">Event: ${eventDesc}</p>
                <p style="font-size: 0.6rem; font-family: monospace; color: #64748b;">TX: ${tx.substring(0, 20)}...</p>
            </div>
        `;
        list.prepend(newBet);
        const empty = document.querySelector('.empty-state');
        if (empty) empty.remove();

    } catch (err) {
        console.error("Transaction Error:", err);
        alert("Transaction failed. Do you have enough GEN tokens?");
    }
}

// 5. EVENT LISTENERS
window.addEventListener('load', init);

// Wrap in checks to prevent errors if buttons aren't in HTML yet
if (document.getElementById('place-bet-btn')) {
    document.getElementById('place-bet-btn').addEventListener('click', placeBet);
}
if (document.getElementById('create-wallet-btn')) {
    document.getElementById('create-wallet-btn').addEventListener('click', createNewWallet);
}