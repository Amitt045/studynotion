
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const User = require("../Model/User");

dotenv.config();

// first fetch the token
// validate
// then jwt.verify(tojken,jwtsecret)
// then req.user=decode

exports.auth = async (req, res, next) => {
	try {
		const rawToken =
			req.cookies?.token ||
			req.body?.token ||
			req.header("Authorization")?.replace(/^Bearer\s+/, "");

		const token = rawToken?.replace(/^"|"$/g, "").replace(/\\"/g, "").trim();
		
		console.log("Auth Header:", req.header("Authorization"));
		console.log("Token received:", token);
		
		if (!token || token === "null" || token === "undefined") {
			return res.status(401).json({ success: false, message: `Token Missing` });
		}

		try {
			const decode = await jwt.verify(token, process.env.JWT_SECRET);
			console.log("Decoded JWT payload:", decode);
			req.user = decode;
		} catch (error) {
			console.error("JWT Verification error:", error.message);
			return res
				.status(401)
				.json({ success: false, message: "token is invalid" });
		}

		next();
	} catch (error) {
		
		return res.status(401).json({
			success: false,
			message: `Something Went Wrong While Validating the Token`,
		});
	}
};
exports.isStudent = async (req, res, next) => {
	try {
		const userDetails = await User.findOne({ email: req.user.email });
		

		if (userDetails.accountType !== "Student") {
			return res.status(401).json({
				success: false,
				message: "This is a Protected Route for Students",
			});
		}
		next();
	} catch (error) {
		return res
			.status(500)
			.json({ success: false, message: `User Role Can't be Verified` });
	}
};
exports.isAdmin = async (req, res, next) => {
	try {
		const userDetails = await User.findOne({ email: req.user.email });

		if (userDetails.accountType !== "Admin") {
			return res.status(401).json({
				success: false,
				message: "This is a Protected Route for Admin",
			});
		}
		next();
	} catch (error) {
		return res
			.status(500)
			.json({ success: false, message: `User Role Can't be Verified` });
	}
};
exports.isInstructor = async (req, res, next) => {
	try {
		const userDetails = await User.findOne({ email: req.user.email });
		console.log("isInstructor userDetails:", userDetails?.email, userDetails?.accountType);

		if (!userDetails || userDetails.accountType !== "Instructor") {
			return res.status(401).json({
				success: false,
				message: "This is a Protected Route for Instructor",
			});
		}
		next();
	} catch (error) {
		console.error("isInstructor middleware error:", error);
		return res
			.status(500)
			.json({ success: false, message: `User Role Can't be Verified` });
	}
};