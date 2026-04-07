const mongoose = require("mongoose");

const MONGODB_URI = "mongodb://localhost:27017/truenorth-capital-group";

async function seed() {
    const userEmail = process.argv[2];
    if (!userEmail) {
        console.error("Please provide a user email: node seed-dashboard.js user@example.com");
        process.exit(1);
    }

    try {
        await mongoose.connect(MONGODB_URI);
        console.log("Connected to MongoDB.");

        const UserSchema = new mongoose.Schema({ email: String });
        const User = mongoose.models.User || mongoose.model("User", UserSchema);

        const user = await User.findOne({ email: userEmail });
        if (!user) {
            console.error(`User with email ${userEmail} not found.`);
            process.exit(1);
        }

        const userId = user._id;

        // Portfolio Data
        const PortfolioSchema = new mongoose.Schema({
            userId: mongoose.Schema.Types.ObjectId,
            totalValue: Number,
            investedCapital: Number,
            unrealizedGain: Number,
            annualizedReturn: Number,
            managerUpdate: Object,
            allocations: Array,
        });
        const Portfolio = mongoose.models.Portfolio || mongoose.model("Portfolio", PortfolioSchema);

        await Portfolio.deleteMany({ userId });

        await Portfolio.create({
            userId,
            totalValue: 4250890.00,
            investedCapital: 3100000.00,
            unrealizedGain: 1150890.00,
            annualizedReturn: 12.8,
            managerUpdate: {
                cioName: "Jonathan Hayes",
                cioTitle: "Chief Investment Officer",
                month: "Oct 2025",
                updates: [
                    {
                        title: "Strategy Update",
                        content: "We have slightly reduced duration in the fixed-income portfolio amid shifting central bank rhetoric, simultaneously deploying capital into newly originated private credit tranches yielding 11.5% net."
                    },
                    {
                        title: "Market Positioning",
                        content: "Equities remain a neutral weight. We continue to favor defensive sectors and real assets that provide inflation hedging characteristics."
                    },
                    {
                        title: "Risk Outlook",
                        content: "Overall portfolio volatility remains within the targeted 6-8% band. Principal protection is our primary mandate moving into Q4."
                    }
                ]
            },
            allocations: [
                { category: "Private Equity", percentage: 40, value: 1700356.00, color: "#C6A75E" },
                { category: "Fixed Income", percentage: 30, value: 1275267.00, color: "#8A795D" },
                { category: "Real Assets", percentage: 15, value: 637633.50, color: "#5C5C5C" },
                { category: "Structured Notes", percentage: 10, value: 425089.00, color: "#3A3A3A" },
                { category: "Cash & Equivalents", percentage: 5, value: 212544.50, color: "#808080" }
            ]
        });

        console.log("Portfolio seeded.");

        // Transaction Data
        const TransactionSchema = new mongoose.Schema({
            userId: mongoose.Schema.Types.ObjectId,
            refId: String,
            date: Date,
            type: String,
            asset: String,
            amount: Number,
            status: String,
            isPositive: Boolean,
        });
        const Transaction = mongoose.models.Transaction || mongoose.model("Transaction", TransactionSchema);

        await Transaction.deleteMany({ userId });

        const transactions = [
            {
                refId: "TXN-982374-1",
                date: new Date("2025-10-15"),
                type: "Distribution",
                asset: "North American Private Credit Fund IV",
                amount: 21500.00,
                status: "Completed",
                isPositive: true
            },
            {
                refId: "TXN-982374-2",
                date: new Date("2025-10-01"),
                type: "Management Fee",
                asset: "TrueNorth Capital Group Discretionary Mandate",
                amount: 8500.00,
                status: "Completed",
                isPositive: false
            },
            {
                refId: "TXN-982374-3",
                date: new Date("2025-09-28"),
                type: "Capital Contribution",
                asset: "Main Cash Account",
                amount: 250000.00,
                status: "Completed",
                isPositive: true
            },
            {
                refId: "TXN-982374-4",
                date: new Date("2025-09-30"),
                type: "Reinvestment",
                asset: "US Treasury 4.5% 2033",
                amount: 250000.00,
                status: "Completed",
                isPositive: false
            },
            {
                refId: "TXN-982374-5",
                date: new Date("2025-07-15"),
                type: "Distribution",
                asset: "Global Infrastructure Partners II",
                amount: 45000.00,
                status: "Completed",
                isPositive: true
            },
            {
                refId: "TXN-982374-6",
                date: new Date("2025-06-30"),
                type: "Withdrawal",
                asset: "Main Cash Account",
                amount: 100000.00,
                status: "Completed",
                isPositive: false
            }
        ];

        for (const txn of transactions) {
            await Transaction.create({ 
                ...txn, 
                userId, 
                refId: `${txn.refId}-${userEmail}` 
            });
        }

        console.log("Transactions seeded.");
        process.exit(0);
    } catch (error) {
        console.error("Seeding failed:", error);
        process.exit(1);
    }
}

seed();
