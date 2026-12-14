// import connectDB from "@/lib/mongodb";

// export const register = async () => {
//   if (process.env.NEXT_RUNTIME === "nodejs") {
//     console.log("Starting WalletWise...");

//     try {
//       await connectDB();
//     } catch (error) {
//       console.error("WalletWise database startup failed:", error);
//       throw error;
//     }
//   }
// };

export const register = async () => {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    console.log("Starting WalletWise...");
  }
};
