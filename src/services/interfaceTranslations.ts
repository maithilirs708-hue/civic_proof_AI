import type { InterfaceLanguage } from "@/services/interfaceLanguage";

const KANNADA_COPY: Readonly<Record<string, string>> = {
  "Display language": "ಪ್ರದರ್ಶನ ಭಾಷೆ",
  "Primary navigation": "ಮುಖ್ಯ ನ್ಯಾವಿಗೇಷನ್",
  "Overview": "ಅವಲೋಕನ",
  "Citizen Portal": "ನಾಗರಿಕರ ಪೋರ್ಟಲ್",
  "Report Problem": "ಸಮಸ್ಯೆ ವರದಿ",
  "Officer Workbench": "ಅಧಿಕಾರಿ ಕಾರ್ಯಕ್ಷೇತ್ರ",
  "CivicPulse": "ಸಿವಿಕ್‌ಪಲ್ಸ್",
  "Regional Data": "ಪ್ರದೇಶದ ಮಾಹಿತಿ",
  "Sign in": "ಲಾಗಿನ್",
  "Sign in or create an account": "ಲಾಗಿನ್ ಮಾಡಿ ಅಥವಾ ಖಾತೆ ತೆರೆಯಿರಿ",
  "Report a problem": "ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ",
  "Open navigation menu": "ನ್ಯಾವಿಗೇಷನ್ ಮೆನು ತೆರೆಯಿರಿ",
  "Close navigation menu": "ನ್ಯಾವಿಗೇಷನ್ ಮೆನು ಮುಚ್ಚಿ",
  "Skip to main content": "ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ತೆರಳಿ",
  "Workspace navigation": "ಕಾರ್ಯಕ್ಷೇತ್ರ ನ್ಯಾವಿಗೇಷನ್",
  "Workspaces": "ಕಾರ್ಯಕ್ಷೇತ್ರಗಳು",
  "Platform overview": "ವೇದಿಕೆಯ ಅವಲೋಕನ",
  "My complaints": "ನನ್ನ ದೂರುಗಳು",
  "Report a civic problem": "ನಾಗರಿಕ ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ",
  "Officer workbench": "ಅಧಿಕಾರಿ ಕಾರ್ಯಕ್ಷೇತ್ರ",
  "CivicPulse analytics": "ಸಿವಿಕ್‌ಪಲ್ಸ್ ವಿಶ್ಲೇಷಣೆ",
  "Regional data": "ಪ್ರದೇಶದ ಮಾಹಿತಿ",
  "Demonstration Mode:": "ಪ್ರದರ್ಶನ ಮೋಡ್:",
  "Synthetic demonstration records only. Role switching previews UI layouts and is not authentication; no passwords are collected or stored.":
    "ಇವು ಕೇವಲ ಕೃತಕ ಪ್ರದರ್ಶನ ದಾಖಲೆಗಳು. ಪಾತ್ರ ಬದಲಾವಣೆ ಪರದೆಗಳ ಪೂರ್ವವೀಕ್ಷಣೆ ಮಾತ್ರ; ಇದು ದೃಢೀಕರಣವಲ್ಲ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್‌ಗಳನ್ನು ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ.",
  "Refresh backend data": "ಬ್ಯಾಕೆಂಡ್ ಮಾಹಿತಿಯನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ",
  "Reload complaint data from the backend": "ಬ್ಯಾಕೆಂಡ್‌ನಿಂದ ದೂರು ಮಾಹಿತಿಯನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ",
  "Loading complaint records from the CivicProof backend…": "CivicProof ಬ್ಯಾಕೆಂಡ್‌ನಿಂದ ದೂರು ದಾಖಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…",
  "Could not load CivicProof records:": "CivicProof ದಾಖಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ:",
  "Checking your CivicProof account access…": "ನಿಮ್ಮ CivicProof ಖಾತೆಯ ಪ್ರವೇಶವನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ…",
  "Loading workspace...": "ಕಾರ್ಯಕ್ಷೇತ್ರವನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…",
  "Secure account access": "ಸುರಕ್ಷಿತ ಖಾತೆ ಪ್ರವೇಶ",
  "Sign in to CivicProof": "CivicProof ಗೆ ಲಾಗಿನ್ ಮಾಡಿ",
  "Use your registered email and password. Citizens can create an account.":
    "ನೋಂದಾಯಿತ ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ. ನಾಗರಿಕರು ಹೊಸ ಖಾತೆ ತೆರೆಯಬಹುದು.",
  "Notice:": "ಸೂಚನೆ:",
  "Sign in with your CivicProof account. Citizens can register; officer accounts are provisioned by the municipality.":
    "ನಿಮ್ಮ CivicProof ಖಾತೆಯಿಂದ ಲಾಗಿನ್ ಮಾಡಿ. ನಾಗರಿಕರು ನೋಂದಾಯಿಸಿಕೊಳ್ಳಬಹುದು; ಅಧಿಕಾರಿ ಖಾತೆಗಳನ್ನು ನಗರಸಭೆ ಒದಗಿಸುತ್ತದೆ.",
  "Email address": "ಇಮೇಲ್ ವಿಳಾಸ",
  "Password": "ಪಾಸ್‌ವರ್ಡ್",
  "Signing in…": "ಲಾಗಿನ್ ಆಗುತ್ತಿದೆ…",
  "New citizen?": "ಹೊಸ ನಾಗರಿಕರೇ?",
  "Create an account": "ಖಾತೆ ತೆರೆಯಿರಿ",
  "Citizen account": "ನಾಗರಿಕರ ಖಾತೆ",
  "Citizen Registration": "ನಾಗರಿಕರ ನೋಂದಣಿ",
  "Create a citizen account to submit and track your own complaints.":
    "ನಿಮ್ಮ ದೂರುಗಳನ್ನು ಸಲ್ಲಿಸಲು ಮತ್ತು ಅವುಗಳ ಸ್ಥಿತಿಯನ್ನು ನೋಡಲು ನಾಗರಿಕರ ಖಾತೆ ತೆರೆಯಿರಿ.",
  "Create a citizen account": "ನಾಗರಿಕರ ಖಾತೆ ತೆರೆಯಿರಿ",
  "Your credentials are handled by this CivicProof server.":
    "ನಿಮ್ಮ ಖಾತೆಯ ವಿವರಗಳನ್ನು ಈ CivicProof ಸರ್ವರ್ ನಿರ್ವಹಿಸುತ್ತದೆ.",
  "Confirm password": "ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ",
  "Use at least 12 characters.": "ಕನಿಷ್ಠ 12 ಅಕ್ಷರಗಳನ್ನು ಬಳಸಿ.",
  "Creating account…": "ಖಾತೆ ತೆರೆಯಲಾಗುತ್ತಿದೆ…",
  "Create account": "ಖಾತೆ ತೆರೆಯಿರಿ",
  "Already registered? Sign in": "ಈಗಾಗಲೇ ನೋಂದಾಯಿಸಿದ್ದೀರಾ? ಲಾಗಿನ್ ಮಾಡಿ",
  "Passwords do not match.": "ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.",
  "Use a password with at least 12 characters.": "ಕನಿಷ್ಠ 12 ಅಕ್ಷರಗಳ ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ.",
  "Unable to sign in. Please try again.": "ಲಾಗಿನ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "Unable to create the account. Please try again.": "ಖಾತೆ ತೆರೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "Track submitted issues, review officer updates, and follow resolution evidence.":
    "ಸಲ್ಲಿಸಿದ ಸಮಸ್ಯೆಗಳ ಸ್ಥಿತಿ, ಅಧಿಕಾರಿ ನವೀಕರಣಗಳು ಮತ್ತು ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯವನ್ನು ನೋಡಿ.",
  "Synthetic demonstration data": "ಕೃತಕ ಪ್ರದರ್ಶನದ ಮಾಹಿತಿ",
  "Total demo reports": "ಒಟ್ಟು ಪ್ರದರ್ಶನ ದೂರುಗಳು",
  "Loaded from CivicProof backend": "CivicProof ಬ್ಯಾಕೆಂಡ್‌ನಿಂದ ಲೋಡ್ ಮಾಡಲಾಗಿದೆ",
  "Active / In progress": "ಸಕ್ರಿಯ / ಪ್ರಗತಿಯಲ್ಲಿದೆ",
  "Submitted through In Progress": "ಸಲ್ಲಿಸಲಾಗಿದೆ ಇಂದ ಪ್ರಗತಿಯಲ್ಲಿದೆವರೆಗೆ",
  "Awaiting your verification": "ನಿಮ್ಮ ಪರಿಶೀಲನೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ",
  "Evidence awaiting confirmation or human review": "ದೃಢೀಕರಣ ಅಥವಾ ಮಾನವ ಪರಿಶೀಲನೆಗಾಗಿ ಸಾಕ್ಷ್ಯ ಕಾಯುತ್ತಿದೆ",
  "Jurisdiction verification": "ವ್ಯಾಪ್ತಿ ಪರಿಶೀಲನೆ",
  "Outside verified boundary reference": "ಪರಿಶೀಲಿತ ವ್ಯಾಪ್ತಿಯ ಹೊರಗೆ",
  "Pending actions:": "ಬಾಕಿ ಇರುವ ಕ್ರಮಗಳು:",
  "complaint": "ದೂರು",
  "complaints": "ದೂರುಗಳು",
  "awaiting resolution review": "ಪರಿಹಾರ ಪರಿಶೀಲನೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ",
  "Inspect submitted resolution evidence and respond for": "ಸಲ್ಲಿಸಿದ ಪರಿಹಾರ ಸಾಕ್ಷ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ, ಈ ದೂರಿಗೆ ಪ್ರತಿಕ್ರಿಯಿಸಿ:",
  "Review latest resolution": "ಇತ್ತೀಚಿನ ಪರಿಹಾರವನ್ನು ಪರಿಶೀಲಿಸಿ",
  "Search complaints": "ದೂರುಗಳನ್ನು ಹುಡುಕಿ",
  "Search by reference ID, title, or locality...": "ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ, ಶೀರ್ಷಿಕೆ ಅಥವಾ ಸ್ಥಳದ ಮೂಲಕ ಹುಡುಕಿ…",
  "Filter by status": "ಸ್ಥಿತಿಯ ಮೂಲಕ ವಿಂಗಡಿಸಿ",
  "All statuses": "ಎಲ್ಲಾ ಸ್ಥಿತಿಗಳು",
  "Your complaints could not be loaded": "ನಿಮ್ಮ ದೂರುಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ",
  "No matching complaints": "ಹೊಂದುವ ದೂರುಗಳಿಲ್ಲ",
  "You have not submitted any complaints in this demo session yet.": "ಈ ಪ್ರದರ್ಶನ ಅವಧಿಯಲ್ಲಿ ನೀವು ಇನ್ನೂ ಯಾವುದೇ ದೂರು ಸಲ್ಲಿಸಿಲ್ಲ.",
  "No complaints match your current search or status filter.": "ನಿಮ್ಮ ಹುಡುಕಾಟ ಅಥವಾ ಸ್ಥಿತಿ ಫಿಲ್ಟರ್‌ಗೆ ಹೊಂದುವ ದೂರುಗಳಿಲ್ಲ.",
  "Clear filters": "ಫಿಲ್ಟರ್‌ಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ",
  "Citizen Profile (Demo)": "ನಾಗರಿಕರ ಪ್ರೊಫೈಲ್ (ಪ್ರದರ್ಶನ)",
  "Preview session — not real authentication.": "ಪೂರ್ವವೀಕ್ಷಣೆ ಅವಧಿ — ನೈಜ ದೃಢೀಕರಣವಲ್ಲ.",
  "Demo Citizen": "ಪ್ರದರ್ಶನ ನಾಗರಿಕ",
  "Synthetic submissions are stored by the CivicProof backend and remain available after a page refresh.":
    "ಕೃತಕ ಪ್ರದರ್ಶನ ಸಲ್ಲಿಕೆಗಳನ್ನು CivicProof ಬ್ಯಾಕೆಂಡ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ ಮತ್ತು ಪುಟವನ್ನು ಮರುಲೋಡ್ ಮಾಡಿದ ನಂತರವೂ ಲಭ್ಯವಿರುತ್ತವೆ.",
  "Mark all read": "ಎಲ್ಲವನ್ನೂ ಓದಿದಂತೆ ಗುರುತಿಸಿ",
  "No demo notifications yet.": "ಇನ್ನೂ ಯಾವುದೇ ಪ್ರದರ್ಶನ ಅಧಿಸೂಚನೆಗಳಿಲ್ಲ.",
  "Recent activity": "ಇತ್ತೀಚಿನ ಚಟುವಟಿಕೆ",
  "Latest status events across your demo complaints.": "ನಿಮ್ಮ ಪ್ರದರ್ಶನ ದೂರುಗಳ ಇತ್ತೀಚಿನ ಸ್ಥಿತಿ ಬದಲಾವಣೆಗಳು.",
  "Activity will appear after a complaint is submitted.": "ದೂರು ಸಲ್ಲಿಸಿದ ನಂತರ ಚಟುವಟಿಕೆ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.",
  "Use the": "ಇದನ್ನು ಬಳಸಿ:",
  "View municipal registry": "ನಗರಸಭೆ ಪಟ್ಟಿಯನ್ನು ನೋಡಿ",
  "View tracking": "ಸ್ಥಿತಿಯನ್ನು ನೋಡಿ",
  "Synthetic demo": "ಕೃತಕ ಪ್ರದರ್ಶನ",
  "photo": "ಫೋಟೋ",
  "photos": "ಫೋಟೋಗಳು",
  "Suggested category:": "ಸೂಚಿಸಿದ ವರ್ಗ:",
  "Suggested severity:": "ಸೂಚಿಸಿದ ತೀವ್ರತೆ:",
  "Officer-reviewed category:": "ಅಧಿಕಾರಿ ಪರಿಶೀಲಿಸಿದ ವರ್ಗ:",
  "Officer priority:": "ಅಧಿಕಾರಿಯ ಆದ್ಯತೆ:",
  "Unassigned": "ನಿಯೋಜಿಸಿಲ್ಲ",
  "Not available": "ಲಭ್ಯವಿಲ್ಲ",
  "AI analysis:": "AI ವಿಶ್ಲೇಷಣೆ:",
  "Low": "ಕಡಿಮೆ",
  "Moderate": "ಮಧ್ಯಮ",
  "Medium": "ಮಧ್ಯಮ",
  "High": "ಹೆಚ್ಚು",
  "Urgent": "ತುರ್ತು",
  "Critical": "ಅತ್ಯಂತ ಗಂಭೀರ",
  "Routine": "ಸಾಮಾನ್ಯ",
  "Standard": "ಪ್ರಮಾಣಿತ",
  "Submitted": "ಸಲ್ಲಿಸಲಾಗಿದೆ",
  "Under Review": "ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ",
  "Assigned": "ನಿಯೋಜಿಸಲಾಗಿದೆ",
  "In Progress": "ಪ್ರಗತಿಯಲ್ಲಿದೆ",
  "Resolved": "ಪರಿಹರಿಸಲಾಗಿದೆ",
  "Reopened": "ಮರುತೆರೆಯಲಾಗಿದೆ",
  "Pending": "ಬಾಕಿಯಿದೆ",
  "Completed": "ಪೂರ್ಣಗೊಂಡಿದೆ",
  "Failed": "ವಿಫಲವಾಗಿದೆ",
  "Requires Review": "ಪರಿಶೀಲನೆ ಅಗತ್ಯ",
  "Pending Officer Review": "ಅಧಿಕಾರಿ ಪರಿಶೀಲನೆ ಬಾಕಿಯಿದೆ",
  "Accepted by Officer": "ಅಧಿಕಾರಿ ಅಂಗೀಕರಿಸಿದ್ದಾರೆ",
  "Modified by Officer": "ಅಧಿಕಾರಿ ಬದಲಾಯಿಸಿದ್ದಾರೆ",
  "Dismissed by Officer": "ಅಧಿಕಾರಿ ತಿರಸ್ಕರಿಸಿದ್ದಾರೆ",
  "Officially verified": "ಅಧಿಕೃತವಾಗಿ ಪರಿಶೀಲಿಸಲಾಗಿದೆ",
  "Historical government reference": "ಐತಿಹಾಸಿಕ ಸರ್ಕಾರಿ ಉಲ್ಲೇಖ",
  "Awaiting verification": "ಪರಿಶೀಲನೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ",
  "Identity unverified": "ಗುರುತು ಪರಿಶೀಲಿಸಲಾಗಿಲ್ಲ",
  "Verified": "ಪರಿಶೀಲಿಸಲಾಗಿದೆ",
  "Municipal Officer": "ನಗರಸಭೆ ಅಧಿಕಾರಿ",
  "Citizen": "ನಾಗರಿಕ",
  "Status changed:": "ಸ್ಥಿತಿ ಬದಲಾಗಿದೆ:",
  "No status updates recorded yet.": "ಇನ್ನೂ ಯಾವುದೇ ಸ್ಥಿತಿ ನವೀಕರಣ ದಾಖಲಾಗಿಲ್ಲ.",
  "priority": "ಆದ್ಯತೆ",
  "Resolution Integrity Engine": "ಪರಿಹಾರದ ಸಮಗ್ರತಾ ವ್ಯವಸ್ಥೆ",
  "Preview citizen tracking & verification flow": "ನಾಗರಿಕರ ಟ್ರ್ಯಾಕಿಂಗ್ ಮತ್ತು ಪರಿಶೀಲನಾ ಕ್ರಮವನ್ನು ಪೂರ್ವವೀಕ್ಷಿಸಿ",
  "CivicPulse Explorer": "ಸಿವಿಕ್‌ಪಲ್ಸ್ ವೀಕ್ಷಣೆ",
  "Open CivicPulse (Synthetic demo)": "ಸಿವಿಕ್‌ಪಲ್ಸ್ ತೆರೆಯಿರಿ (ಕೃತಕ ಪ್ರದರ್ಶನ)",
  "Eight Configurable Civic Service Categories": "ಸಂರಚಿಸಬಹುದಾದ ಎಂಟು ನಾಗರಿಕ ಸೇವಾ ವರ್ಗಗಳು",
  "Configurable demo SLA targets": "ಬದಲಾಯಿಸಬಹುದಾದ ಪ್ರದರ್ಶನ SLA ಗುರಿಗಳು",
  "View full source registry": "ಪೂರ್ಣ ಮೂಲಗಳ ದಾಖಲೆಯನ್ನು ನೋಡಿ",
  "2022 Works Record": "2022ರ ಕಾಮಗಾರಿಗಳ ದಾಖಲೆ",
  "Jurisdiction Check": "ವ್ಯಾಪ್ತಿ ಪರಿಶೀಲನೆ",
  "Centralized Local Data Layer": "ಕೇಂದ್ರೀಕೃತ ಸ್ಥಳೀಯ ಮಾಹಿತಿ ವ್ಯವಸ್ಥೆ",
  "CivicProof Municipal Registry": "ಸಿವಿಕ್‌ಪ್ರೂಫ್ ನಗರಸಭೆ ಪಟ್ಟಿ",
  "Urban Local Body Identity": "ನಗರ ಸ್ಥಳೀಯ ಸಂಸ್ಥೆಯ ಗುರುತು",
  "Official administrative hierarchy for the municipal registry.":
    "ಮunicipal registry ನ ಅಧಿಕೃತ ಆಡಳಿತಾತ್ಮಕ ಕ್ರಮ.",
  "Urban Local Body": "ನಗರ ಸ್ಥಳೀಯ ಸಂಸ್ಥೆ",
  "Taluk & District": "ತಾಲೂಕು ಮತ್ತು ಜಿಲ್ಲೆ",
  "State & Country": "ರಾಜ್ಯ ಮತ್ತು ದೇಶ",
  "Ward Identifiers (Ward 1 – Ward 23)": "ವಾರ್ಡ್ ಗುರುತುಗಳು (ವಾರ್ಡ್ 1 ರಿಂದ 23)",
  "Census of India records document numbered wards for municipalities. Wards without supplied locality data show only their numbered identifier.":
    "ಭಾರತದ ಜನಗಣತಿ ದಾಖಲೆಗಳಲ್ಲಿ ಮಹಾನಗರ ಪಾಲಿಕೆಗಳ ಸಂಖ್ಯೆಯ ವಾರ್ಡ್‌ಗಳಿವೆ. ಐತಿಹಾಸಿಕ ಸ್ಥಳ ಉಲ್ಲೇಖವಿಲ್ಲದ ವಾರ್ಡ್‌ಗಳಿಗೆ ಸಂಖ್ಯೆ ಮಾತ್ರ ತೋರಿಸಲಾಗಿದೆ.",
  "Historical ref": "ಐತಿಹಾಸಿಕ ಉಲ್ಲೇಖ",
  "Numbered only": "ಸಂಖ್ಯೆ ಮಾತ್ರ",
  "No locality reference supplied; boundary awaiting verification.": "ಸ್ಥಳದ ಉಲ್ಲೇಖವಿಲ್ಲ; ಗಡಿ ಪರಿಶೀಲನೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ.",
  "Local Planning Area vs. Municipal Jurisdiction": "ಸ್ಥಳೀಯ ಯೋಜನಾ ಪ್ರದೇಶ ಮತ್ತು ಮಹಾನಗರ ಪಾಲಿಕೆ ವ್ಯಾಪ್ತಿ",
  "Separate configurable dataset ensuring peripheral villages are not automatically assigned to municipal wards.":
    "ಹೊರವಲಯದ ಗ್ರಾಮಗಳನ್ನು ಮಹಾನಗರ ಪಾಲಿಕೆಗೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಸೇರಿಸದಂತೆ ಪ್ರತ್ಯೇಕವಾಗಿ ನಿರ್ವಹಿಸುವ ಮಾಹಿತಿ.",
  "Official Reference Sources": "ಅಧಿಕೃತ ಉಲ್ಲೇಖ ಮೂಲಗಳು",
  "Source attributions preserved in the local configuration layer.": "ಸ್ಥಳೀಯ ಸಂರಚನೆಯಲ್ಲಿ ಮೂಲಗಳ ವಿವರಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.",
  "Source URL": "ಮೂಲದ ಜಾಲತಾಣ",
  "Explore the accountability workflow": "ಹೊಣೆಗಾರಿಕೆ ಕಾರ್ಯವಿಧಾನವನ್ನು ತಿಳಿಯಿರಿ",
  "Start in the citizen reporting shell, review the officer triage workbench, or inspect the municipal data registry.":
    "ನಾಗರಿಕರ ವರದಿ ಪುಟದಿಂದ ಪ್ರಾರಂಭಿಸಿ, ಅಧಿಕಾರಿ ಪರಿಶೀಲನಾ ಕಾರ್ಯಕ್ಷೇತ್ರವನ್ನು ನೋಡಿ ಅಥವಾ ನಗರಸಭೆಯ ವಾರ್ಡ್ ಮತ್ತು ಮೂಲಗಳ ಕೇಂದ್ರೀಕೃತ ಮಾಹಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.",
  "Citizen portal": "ನಾಗರಿಕರ ಪೋರ್ಟಲ್",
  "Open Citizen Portal": "ನಾಗರಿಕರ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ",
  "Open Officer Workbench": "ಅಧಿಕಾರಿ ಕಾರ್ಯಕ್ಷೇತ್ರ ತೆರೆಯಿರಿ",
  "Demo role sign-in": "ಪ್ರದರ್ಶನ ಪಾತ್ರದ ಲಾಗಿನ್",
  "Platform Workspaces": "ವೇದಿಕೆಯ ಕಾರ್ಯಕ್ಷೇತ್ರಗಳು",
  "Municipal officer workbench": "ನಗರಸಭೆ ಅಧಿಕಾರಿ ಕಾರ್ಯಕ್ಷೇತ್ರ",
  "CivicPulse (Synthetic demo)": "ಸಿವಿಕ್‌ಪಲ್ಸ್ (ಕೃತಕ ಪ್ರದರ್ಶನ)",
  "Transparency & Contact": "ಪಾರದರ್ಶಕತೆ ಮತ್ತು ಸಂಪರ್ಕ",
  "Municipal data sources & verification status": "ನಗರಸಭೆ ಮಾಹಿತಿ ಮೂಲಗಳು ಮತ್ತು ಪರಿಶೀಲನಾ ಸ್ಥಿತಿ",
  "Engineering project repository:": "ತಾಂತ್ರಿಕ ಯೋಜನೆಯ ಕೋಡ್ ಸಂಗ್ರಹ:",
  "Civic grievance reporting, AI-assisted triage, and evidence-based resolution verification configured for":
    "ನಾಗರಿಕ ಸಮಸ್ಯೆಗಳ ವರದಿ, AI ನೆರವಿನ ಪರಿಶೀಲನೆ ಮತ್ತು ಸಾಕ್ಷ್ಯಾಧಾರಿತ ಪರಿಹಾರ ದೃಢೀಕರಣ — ಇದಕ್ಕಾಗಿ ರೂಪಿಸಲಾಗಿದೆ:",
  "Independent 24-hour engineering hackathon prototype. Not an official government portal; not endorsed by or integrated with":
    "24 ಗಂಟೆಗಳ ತಾಂತ್ರಿಕ ಹ್ಯಾಕಥಾನ್‌ನಲ್ಲಿ ರೂಪಿಸಿದ ಸ್ವತಂತ್ರ ಮಾದರಿ. ಇದು ಸರ್ಕಾರಿ ಜಾಲತಾಣವಲ್ಲ; ಕೆಳಗಿನ ಸಂಸ್ಥೆಯ ಅನುಮೋದನೆ ಅಥವಾ ಸಂಪರ್ಕ ಹೊಂದಿಲ್ಲ:",
  "Complaint tracking could not be loaded": "ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ",
  "Complaint record not found": "ದೂರು ದಾಖಲೆ ಕಂಡುಬಂದಿಲ್ಲ",
  "This complaint ID is not present in the current demonstration store. It may have been cleared by resetting demo data.":
    "ಈ ಪ್ರದರ್ಶನ ಮಾಹಿತಿಯಲ್ಲಿ ಈ ದೂರು ಗುರುತು ಇಲ್ಲ. ಪ್ರದರ್ಶನ ಮಾಹಿತಿಯನ್ನು ಮರುಹೊಂದಿಸಿದಾಗ ಅದು ಅಳಿಸಲ್ಪಟ್ಟಿರಬಹುದು.",
  "Return to My complaints": "ನನ್ನ ದೂರುಗಳಿಗೆ ಹಿಂತಿರುಗಿ",
  "Back to My complaints": "ನನ್ನ ದೂರುಗಳಿಗೆ ಹಿಂತಿರುಗಿ",
  "Loading complaint tracking details…": "ದೂರಿನ ಸ್ಥಿತಿ ವಿವರಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…",
  "Complaint Summary": "ದೂರಿನ ಸಾರಾಂಶ",
  "Priority": "ಆದ್ಯತೆ",
  "Date submitted": "ಸಲ್ಲಿಸಿದ ದಿನಾಂಕ",
  "Reported by": "ವರದಿ ಮಾಡಿದವರು",
  "Last Updated": "ಕೊನೆಯ ನವೀಕರಣ",
  "Submitted Photographs": "ಸಲ್ಲಿಸಿದ ಛಾಯಾಚಿತ್ರಗಳು",
  "No photographs attached to this demonstration record.": "ಈ ಪ್ರದರ್ಶನ ದಾಖಲೆಗೆ ಯಾವುದೇ ಛಾಯಾಚಿತ್ರಗಳನ್ನು ಸೇರಿಸಿಲ್ಲ.",
  "Status History & Timeline": "ಸ್ಥಿತಿ ಇತಿಹಾಸ ಮತ್ತು ಕಾಲರೇಖೆ",
  "Location Details": "ಸ್ಥಳದ ವಿವರಗಳು",
  "AI-assisted complaint analysis": "AI ನೆರವಿನ ದೂರು ವಿಶ್ಲೇಷಣೆ",
  "AI-analysis simulation": "AI ವಿಶ್ಲೇಷಣೆಯ ಮಾದರಿ",
  "Suggested next steps": "ಮುಂದಿನ ಸೂಚಿಸಲಾದ ಕ್ರಮಗಳು",
  "Officer remarks": "ಅಧಿಕಾರಿಯ ಟಿಪ್ಪಣಿಗಳು",
  "Resolution evidence & verification": "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯ ಮತ್ತು ಪರಿಶೀಲನೆ",
  "Latest submission": "ಇತ್ತೀಚಿನ ಸಲ್ಲಿಕೆ",
  "Attach supporting photograph (optional)": "ಹೆಚ್ಚುವರಿ ಛಾಯಾಚಿತ್ರ ಸೇರಿಸಿ (ಐಚ್ಛಿಕ)",
  "Advisory analysis review": "ಸಲಹಾ ವಿಶ್ಲೇಷಣೆಯ ಪರಿಶೀಲನೆ",
  "No analysis record is available. Review the complaint manually.": "ವಿಶ್ಲೇಷಣೆಯ ದಾಖಲೆ ಲಭ್ಯವಿಲ್ಲ. ದೂರನ್ನು ಕೈಯಾರೆ ಪರಿಶೀಲಿಸಿ.",
  "Human review saved to the CivicProof backend.": "ಮಾನವ ಪರಿಶೀಲನೆಯನ್ನು CivicProof ಬ್ಯಾಕೆಂಡ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.",
  "The analysis record could not be found.": "ವಿಶ್ಲೇಷಣೆಯ ದಾಖಲೆ ಕಂಡುಬಂದಿಲ್ಲ.",
  "The review could not be saved.": "ಪರಿಶೀಲನೆಯನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
  "Deterministic demo suggestions only; not a live AI result or official decision.":
    "ನಿಯಮಾಧಾರಿತ ಪ್ರದರ್ಶನ ಸಲಹೆಗಳು ಮಾತ್ರ; ಇದು ನೈಜ AI ಫಲಿತಾಂಶ ಅಥವಾ ಅಧಿಕೃತ ನಿರ್ಧಾರವಲ್ಲ.",
  "Citizen-reported category": "ನಾಗರಿಕರು ವರದಿ ಮಾಡಿದ ವರ್ಗ",
  "Advisory category suggestion": "ಸಲಹೆಯ ವರ್ಗ",
  "No suggestion": "ಸಲಹೆ ಇಲ್ಲ",
  "Citizen-reported severity": "ನಾಗರಿಕರು ವರದಿ ಮಾಡಿದ ತೀವ್ರತೆ",
  "Urgency dimensions checked": "ಪರಿಶೀಲಿಸಿದ ತುರ್ತು ಅಂಶಗಳು",
  "Known uncertainties": "ತಿಳಿದಿರುವ ಅನಿಶ್ಚಿತತೆಗಳು",
  "Officer verification": "ಅಧಿಕಾರಿಯ ಪರಿಶೀಲನೆ",
  "Explain any modified or dismissed suggestion.": "ಬದಲಾಯಿಸಿದ ಅಥವಾ ತಿರಸ್ಕರಿಸಿದ ಸಲಹೆಗೆ ಕಾರಣ ನೀಡಿ.",
  "Submit resolution evidence": "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯ ಸಲ್ಲಿಸಿ",
  "Upload resolution photograph (required)": "ಪರಿಹಾರದ ಛಾಯಾಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ (ಅಗತ್ಯ)",
  "Describe the work completed and what the citizen should review.": "ಪೂರ್ಣಗೊಳಿಸಿದ ಕೆಲಸ ಮತ್ತು ನಾಗರಿಕರು ಪರಿಶೀಲಿಸಬೇಕಾದ ವಿಷಯವನ್ನು ವಿವರಿಸಿ.",
  "Synthetic demonstration workspace": "ಕೃತಕ ಪ್ರದರ್ಶನ ಕಾರ್ಯಕ್ಷೇತ್ರ",
  "Not an authenticated officer system": "ಅಧಿಕೃತ ಅಧಿಕಾರಿ ವ್ಯವಸ್ಥೆಯಲ್ಲ",
  "Officer assignment & operational priority": "ಅಧಿಕಾರಿ ನಿಯೋಜನೆ ಮತ್ತು ಕಾರ್ಯಾಚರಣಾ ಆದ್ಯತೆ",
  "All categories": "ಎಲ್ಲಾ ವರ್ಗಗಳು",
  "All wards / unassigned": "ಎಲ್ಲಾ ವಾರ್ಡ್‌ಗಳು / ನಿಯೋಜಿಸಿಲ್ಲ",
  "All localities": "ಎಲ್ಲಾ ಸ್ಥಳಗಳು",
  "Not assigned": "ನಿಯೋಜಿಸಿಲ್ಲ",
  "Not separately assessed": "ಪ್ರತ್ಯೇಕವಾಗಿ ಮೌಲ್ಯಮಾಪನ ಮಾಡಿಲ್ಲ",
  "Add a note visible in the citizen tracking timeline.": "ನಾಗರಿಕರ ಕಾಲರೇಖೆಯಲ್ಲಿ ಕಾಣುವ ಟಿಪ್ಪಣಿ ಸೇರಿಸಿ.",
  "Resolution evidence submitted": "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯ ಸಲ್ಲಿಸಲಾಗಿದೆ",
  "Complaint queue": "ದೂರುಗಳ ಪಟ್ಟಿ",
  "Filterable complaint queue": "ಫಿಲ್ಟರ್ ಮಾಡಬಹುದಾದ ದೂರುಗಳ ಪಟ್ಟಿ",
  "Search reference, description, or locality": "ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ, ವಿವರಣೆ ಅಥವಾ ಸ್ಥಳ ಹುಡುಕಿ",
  "The complaint queue could not be loaded": "ದೂರುಗಳ ಪಟ್ಟಿಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ",
  "No demo complaints": "ಪ್ರದರ್ಶನ ದೂರುಗಳಿಲ್ಲ",
  "No matching reports": "ಹೊಂದುವ ವರದಿಗಳಿಲ್ಲ",
  "Verify jurisdiction": "ವ್ಯಾಪ್ತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ",
  "Selected complaint details": "ಆಯ್ಕೆ ಮಾಡಿದ ದೂರಿನ ವಿವರಗಳು",
  "Select a complaint": "ದೂರನ್ನು ಆಯ್ಕೆಮಾಡಿ",
  "CivicPulse · synthetic demo data": "ಸಿವಿಕ್‌ಪಲ್ಸ್ · ಕೃತಕ ಪ್ರದರ್ಶನದ ಮಾಹಿತಿ",
  "Not official municipal statistics": "ಅಧಿಕೃತ ನಗರಸಭೆ ಅಂಕಿಅಂಶಗಳಲ್ಲ",
  "No synthetic reports available": "ಕೃತಕ ಪ್ರದರ್ಶನ ವರದಿಗಳಿಲ್ಲ",
  "Filter backend records": "ಬ್ಯಾಕೆಂಡ್ ದಾಖಲೆಗಳನ್ನು ಫಿಲ್ಟರ್ ಮಾಡಿ",
  "All priorities": "ಎಲ್ಲಾ ಆದ್ಯತೆಗಳು",
  "Location completeness and jurisdiction cautions": "ಸ್ಥಳದ ಪೂರ್ಣತೆ ಮತ್ತು ವ್ಯಾಪ್ತಿಯ ಎಚ್ಚರಿಕೆಗಳು",
  "No reports match these filters": "ಈ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಹೊಂದುವ ವರದಿಗಳಿಲ್ಲ",
  "Reports by service category": "ಸೇವಾ ವರ್ಗದ ಪ್ರಕಾರ ವರದಿಗಳು",
  "Workflow status distribution": "ಕಾರ್ಯವಿಧಾನದ ಸ್ಥಿತಿಗಳ ಹಂಚಿಕೆ",
  "Officer operational priority": "ಅಧಿಕಾರಿಯ ಕಾರ್ಯಾಚರಣಾ ಆದ್ಯತೆ",
  "Active case trend": "ಸಕ್ರಿಯ ಪ್ರಕರಣಗಳ ಪ್ರವೃತ್ತಿ",
  "Supplied-coordinate reports and potential hotspots": "ಒದಗಿಸಿದ ನಿರ್ದೇಶಾಂಕಗಳ ವರದಿಗಳು ಮತ್ತು ಸಂಭವನೀಯ ಕೇಂದ್ರಗಳು",
  "Location summary": "ಸ್ಥಳದ ಸಾರಾಂಶ",
  "Location pending verification": "ಸ್ಥಳ ಪರಿಶೀಲನೆ ಬಾಕಿಯಿದೆ",
  "Jurisdiction verification required.": "ವ್ಯಾಪ್ತಿಯನ್ನು ಪರಿಶೀಲಿಸುವುದು ಅಗತ್ಯ.",
"Local Planning Area (Outside Verified Boundary)": "ಸ್ಥಳೀಯ ಯೋಜನಾ ಪ್ರದೇಶ (ಪರಿಶೀಲಿತ ವ್ಯಾಪ್ತಿಯ ಹೊರಗೆ)",
  "Not supplied": "ಒದಗಿಸಿಲ್ಲ",
  "Reported locality text": "ವರದಿ ಮಾಡಿದ ಸ್ಥಳದ ಪಠ್ಯ",
  "Historical locality reference": "ಐತಿಹಾಸಿಕ ಸ್ಥಳ ಉಲ್ಲೇಖ",
  "Wider Local Planning Area settlement": "ವಿಸ್ತೃತ ಸ್ಥಳೀಯ ಯೋಜನಾ ಪ್ರದೇಶದ ವಸತಿ",
  "Historical municipal planning-area reference": "ಐತಿಹಾಸಿಕ ನಗರ ಯೋಜನಾ ಪ್ರದೇಶದ ಉಲ್ಲೇಖ",
  "Planning-area identifier; assignment unverified": "ಯೋಜನಾ ಪ್ರದೇಶದ ಗುರುತು; ನಿಯೋಜನೆ ಪರಿಶೀಲಿಸಿಲ್ಲ",
  "Planning-area settlement": "ಯೋಜನಾ ಪ್ರದೇಶದ ವಸತಿ",
  "No category-specific issue wording matched the title, description, or supporting text. Generic location wording alone is not enough to assign a service category, so Other civic issues is a low-confidence fallback for officer review.":
    "ಶೀರ್ಷಿಕೆ, ವಿವರಣೆ ಅಥವಾ ಹೆಚ್ಚುವರಿ ಪಠ್ಯದಲ್ಲಿ ಯಾವುದೇ ಸೇವಾ ವರ್ಗಕ್ಕೆ ಹೊಂದುವ ಸಮಸ್ಯೆಯ ಪದಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ಸ್ಥಳದ ಸಾಮಾನ್ಯ ಪದಗಳ ಆಧಾರದಲ್ಲಿ ಮಾತ್ರ ವರ್ಗ ನಿಗದಿಪಡಿಸಲಾಗುವುದಿಲ್ಲ; ಆದ್ದರಿಂದ ಅಧಿಕಾರಿಯ ಪರಿಶೀಲನೆಗಾಗಿ “ಇತರೆ ನಾಗರಿಕ ಸಮಸ್ಯೆಗಳು” ಎಂಬ ಕಡಿಮೆ ವಿಶ್ವಾಸದ ಆಯ್ಕೆಯನ್ನು ತೋರಿಸಲಾಗಿದೆ.",
  "This is a rule-based text match, not a verified classification.": "ಇದು ನಿಯಮಾಧಾರಿತ ಪಠ್ಯ ಹೊಂದಾಣಿಕೆ ಮಾತ್ರ; ಪರಿಶೀಲಿತ ವರ್ಗೀಕರಣವಲ್ಲ.",
  "The suggestion differs from the citizen-selected category": "ಈ ಸಲಹೆ ನಾಗರಿಕರು ಆಯ್ಕೆ ಮಾಡಿದ ವರ್ಗಕ್ಕಿಂತ ಭಿನ್ನವಾಗಿದೆ",
  "Alternative category:": "ಪರ್ಯಾಯ ವರ್ಗ:",
  "No sufficiently supported alternative category was identified.": "ಸಾಕಷ್ಟು ಆಧಾರವಿರುವ ಪರ್ಯಾಯ ವರ್ಗ ಕಂಡುಬಂದಿಲ್ಲ.",
  "Neither a landmark/address nor map coordinates were supplied.": "ಗುರುತಿಸಬಹುದಾದ ಸ್ಥಳ ಅಥವಾ ನಕ್ಷೆಯ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಒದಗಿಸಿಲ್ಲ.",
  "No nearby landmark or address was supplied.": "ಹತ್ತಿರದ ಗುರುತು ಅಥವಾ ವಿಳಾಸವನ್ನು ಒದಗಿಸಿಲ್ಲ.",
  "The complaint text does not state a duration or start time.": "ದೂರು ಪಠ್ಯದಲ್ಲಿ ಸಮಸ್ಯೆಯ ಅವಧಿ ಅಥವಾ ಪ್ರಾರಂಭದ ಸಮಯ ಇಲ್ಲ.",
  "The complaint text does not describe the impact.": "ದೂರು ಪಠ್ಯದಲ್ಲಿ ಸಮಸ್ಯೆಯ ಪರಿಣಾಮವನ್ನು ವಿವರಿಸಿಲ್ಲ.",
  "No supporting photo is attached; image analysis depends on the connected AI vision provider.": "ಹೆಚ್ಚುವರಿ ಫೋಟೋ ಸೇರಿಸಿಲ್ಲ; ಚಿತ್ರ ವಿಶ್ಲೇಷಣೆ ಸಂಪರ್ಕಿತವಾದ AI ದೃಷ್ಯ ಪೂರೈಕೆದಾರರ ಮೇಲೆ ಆధಾರಿತವಾಗಿದೆ.",
  "The description is brief, so useful context may be missing.": "ವಿವರಣೆ ಚಿಕ್ಕದಾಗಿದೆ; ಪರಿಶೀಲನೆಗೆ ಬೇಕಾದ ಕೆಲವು ಮಾಹಿತಿ ಇಲ್ಲದಿರಬಹುದು.",
  "The supplied jurisdiction status requires human verification; no ward or boundary is inferred from text.":
    "ಒದಗಿಸಿದ ವ್ಯಾಪ್ತಿಯ ಸ್ಥಿತಿಗೆ ಮಾನವ ಪರಿಶೀಲನೆ ಅಗತ್ಯ; ಪಠ್ಯದ ಆಧಾರದಲ್ಲಿ ವಾರ್ಡ್ ಅಥವಾ ಗಡಿಯನ್ನು ಊಹಿಸಲಾಗುವುದಿಲ್ಲ.",
  "What is the exact street or safe map-pin location?": "ನಿಖರವಾದ ರಸ್ತೆ ಅಥವಾ ಸುರಕ್ಷಿತ ನಕ್ಷೆ ಪಿನ್ ಸ್ಥಳ ಯಾವುದು?",
  "Is there a nearby landmark that can help the field team find the issue?": "ಕ್ಷೇತ್ರ ತಂಡಕ್ಕೆ ಸಮಸ್ಯೆಯ ಸ್ಥಳ ಪತ್ತೆಹಚ್ಚಲು ಸಹಾಯವಾಗುವ ಹತ್ತಿರದ ಗುರುತು ಇದೆಯೇ?",
  "When did the problem begin, or how long has it been present?": "ಸಮಸ್ಯೆ ಯಾವಾಗ ಪ್ರಾರಂಭವಾಯಿತು ಅಥವಾ ಎಷ್ಟು ಕಾಲದಿಂದ ಇದೆ?",
  "Who or what is affected, and how does the issue affect them?": "ಯಾರು ಅಥವಾ ಯಾವುದು ಪರಿಣಾಮಕ್ಕೆ ಒಳಗಾಗಿದೆ ಮತ್ತು ಸಮಸ್ಯೆ ಹೇಗೆ ಪರಿಣಾಮ ಬೀರುತ್ತದೆ?",
  "If safe and available, can you attach a recent photo of the issue?": "ಸುರಕ್ಷಿತವಾಗಿದ್ದರೆ ಮತ್ತು ಸಾಧ್ಯವಾದರೆ, ಸಮಸ್ಯೆಯ ಇತ್ತೀಚಿನ ಫೋಟೋ ಸೇರಿಸಬಹುದೇ?",
  "Can you add any other details that may help an officer investigate?": "ಅಧಿಕಾರಿಯ ಪರಿಶೀಲನೆಗೆ ಸಹಾಯವಾಗುವ ಇನ್ನಷ್ಟು ವಿವರಗಳನ್ನು ಸೇರಿಸಬಹುದೇ?",
  "Can the reported location be checked against the municipal jurisdiction?": "ವರದಿ ಮಾಡಿದ ಸ್ಥಳವನ್ನು ನಗರಸಭೆಯ ವ್ಯಾಪ್ತಿಯೊಂದಿಗೆ ಪರಿಶೀಲಿಸಬಹುದೇ?",
  "Matched category rule for": "ಈ ವರ್ಗದ ನಿಯಮಕ್ಕೆ ಹೊಂದಿದೆ:",
  "Shared wording:": "ಹೊಂದುವ ಪದಗಳು:",
  "Both reports use": "ಎರಡೂ ವರದಿಗಳಲ್ಲಿ ಈ ವರ್ಗವಿದೆ:",
  "The reported locality or landmark matches.": "ವರದಿ ಮಾಡಿದ ಸ್ಥಳ ಅಥವಾ ಗುರುತು ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ.",
  "Some location wording overlaps.": "ಸ್ಥಳದ ಕೆಲವು ಪದಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತವೆ.",
  "Rule-based text match": "ನಿಯಮಾಧಾರಿತ ಪಠ್ಯ ಹೊಂದಾಣಿಕೆ",
  "Matched": "ಹೊಂದಿದೆ",
  "in": "ಇಲ್ಲಿ",
  "to": "ಗೆ",
  "title": "ಶೀರ್ಷಿಕೆ",
  "description": "ವಿವರಣೆ",
  "supporting text": "ಹೆಚ್ಚುವರಿ ಪಠ್ಯ",
  "location": "ಸ್ಥಳ",
  "No urgency suggestion is available because analysis failed.": "ವಿಶ್ಲೇಷಣೆ ವಿಫಲವಾದ ಕಾರಣ ತುರ್ತು ಮಟ್ಟದ ಸಲಹೆ ಲಭ್ಯವಿಲ್ಲ.",
  "Analysis could not be completed. Review the complaint details manually.": "ವಿಶ್ಲೇಷಣೆ ಪೂರ್ಣಗೊಳ್ಳಲಿಲ್ಲ. ದೂರಿನ ವಿವರಗಳನ್ನು ಕೈಯಾರೆ ಪರಿಶೀಲಿಸಿ.",
  "Analysis failed; no recommendation should be inferred.": "ವಿಶ್ಲೇಷಣೆ ವಿಫಲವಾಗಿದೆ; ಯಾವುದೇ ಸಲಹೆಯನ್ನು ಊಹಿಸಬೇಡಿ.",
  "Review the complaint manually.": "ದೂರನ್ನು ಕೈಯಾರೆ ಪರಿಶೀಲಿಸಿ.",
  "No analysis evidence is available.": "ವಿಶ್ಲೇಷಣೆಯ ಸಾಕ್ಷ್ಯ ಲಭ್ಯವಿಲ್ಲ.",
  "Reported issue:": "ವರದಿ ಮಾಡಿದ ಸಮಸ್ಯೆ:",
  "Citizen-selected category:": "ನಾಗರಿಕರು ಆಯ್ಕೆ ಮಾಡಿದ ವರ್ಗ:",
  "Reported location text:": "ವರದಿ ಮಾಡಿದ ಸ್ಥಳದ ವಿವರ:",
  "Citizen-reported urgency:": "ನಾಗರಿಕರು ವರದಿ ಮಾಡಿದ ತುರ್ತು ಮಟ್ಟ:",
  "Supporting text entries:": "ಹೆಚ್ಚುವರಿ ಪಠ್ಯ ನಮೂದುಗಳು:",
  "No title supplied": "ಶೀರ್ಷಿಕೆ ಒದಗಿಸಿಲ್ಲ",
  "No title supplied.": "ಶೀರ್ಷಿಕೆ ಒದಗಿಸಿಲ್ಲ.",
  "Not supplied.": "ಒದಗಿಸಿಲ್ಲ.",
  "image contents are analyzed by the connected AI vision provider when available.": "ಚಿತ್ರದ ಒಳವಿಷಯವನ್ನು ವಿಶ್ಲೇಷಿಸುವುದಿಲ್ಲ.",
  "This demonstration uses complaint title, description, selected category, location text, and photo metadata. When a local AI vision provider is connected, uploaded photos are automatically analyzed to suggest category, urgency, and description.":
    "ಈ ನಿಯಮಾಧಾರಿತ ಪ್ರದರ್ಶನವು ದೂರಿನ ಶೀರ್ಷಿಕೆ, ವಿವರಣೆ, ಆಯ್ದ ವರ್ಗ, ಸ್ಥಳದ ಪಠ್ಯ ಮತ್ತು ಒದಗಿಸಿದ ಪಠ್ಯ ಮಾಹಿತಿಯನ್ನು ಬಳಸುತ್ತದೆ. ಇದು ಚಿತ್ರದ ಒಳವಿಷಯವನ್ನು ವಿಶ್ಲೇಷಿಸುವುದಿಲ್ಲ ಅಥವಾ ವರದಿ ಮಾಡಿದ ಸಂಗತಿಗಳನ್ನು ಪರಿಶೀಲಿಸುವುದಿಲ್ಲ.",
  "Confirm the issue and urgency using appropriate field or evidence review.": "ಸ್ಥಳ ಪರಿಶೀಲನೆ ಅಥವಾ ಸಾಕ್ಷ್ಯ ಪರಿಶೀಲನೆಯ ಮೂಲಕ ಸಮಸ್ಯೆ ಮತ್ತು ತುರ್ತು ಮಟ್ಟವನ್ನು ದೃಢಪಡಿಸಿ.",
  "Verify the service category and routing before assignment.": "ನಿಯೋಜಿಸುವ ಮೊದಲು ಸೇವಾ ವರ್ಗ ಮತ್ತು ಮಾರ್ಗವನ್ನು ಪರಿಶೀಲಿಸಿ.",
  "Check jurisdiction using authoritative municipal records; do not infer a ward from complaint wording.":
    "ಅಧಿಕೃತ ನಗರಸಭೆ ದಾಖಲೆಗಳ ಮೂಲಕ ವ್ಯಾಪ್ತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ; ದೂರಿನ ಪದಗಳ ಆಧಾರದಲ್ಲಿ ವಾರ್ಡ್ ಊಹಿಸಬೇಡಿ.",
  "Review possible related complaints manually; do not merge based on similarity alone.":
    "ಸಂಬಂಧಿತವಾಗಿರಬಹುದಾದ ದೂರುಗಳನ್ನು ಕೈಯಾರೆ ಪರಿಶೀಲಿಸಿ; ಹೋಲಿಕೆಯ ಆಧಾರದಲ್ಲಿ ಮಾತ್ರ ವಿಲೀನಗೊಳಿಸಬೇಡಿ.",
  "Inspect any submitted photographs independently; this analysis uses text and metadata only.":
    "ಸಲ್ಲಿಸಿದ ಛಾಯಾಚಿತ್ರಗಳನ್ನು ಪ್ರತ್ಯೇಕವಾಗಿ ಪರಿಶೀಲಿಸಿ; ಈ ವಿಶ್ಲೇಷಣೆ ಪಠ್ಯ ಮತ್ತು ಮೆಟಾಡೇಟಾವನ್ನು ಮಾತ್ರ ಬಳಸುತ್ತದೆ.",
  "More than one category received the same top rule score.": "ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ವರ್ಗಗಳಿಗೆ ಒಂದೇ ಗರಿಷ್ಠ ನಿಯಮ ಅಂಕ ಬಂದಿದೆ.",
  "When a local AI vision provider is connected, the system inspects uploaded photographs and suggests category and urgency. Real-world events are verified by municipal officers.":
    "ನ locales AI ದೃಷ್ಯ ಪೂರೈಕೆದಾರರ ಸಂಪರ್ಕಿತವಾಗಿದ್ದರೆ, ವ್ಯವಸ್ಥೆಯು ಅಪ್‌ಲೂಡ್ ಮಾಡಿದ ಛಾಯಾಚಿತ್ರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ವರ್ಗ ಮತ್ತು ತುರ್ತು ಮಟ್ಟವನ್ನು ಸೂಚಿಸುತ್ತದೆ. ನೈಜ ಘಟನೆಗಳನ್ನು ನಗರಸಭೆ ಅಧಿಕಾರಿಗಳು ಪರಿಶೀಲಿಸುತ್ತಾರೆ.",
  "Similarity is a text/location heuristic; possible matches are not confirmed duplicates.":
    "ಹೋಲಿಕೆಯು ಪಠ್ಯ ಮತ್ತು ಸ್ಥಳದ ಆಧಾರಿತ ಅಂದಾಜು ಮಾತ್ರ; ಹೊಂದುವ ದಾಖಲೆಗಳು ಖಚಿತ ನಕಲುಗಳಲ್ಲ.",
  "Not an official government portal": "ಇದು ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಜಾಲತಾಣವಲ್ಲ",
  "This language selection applies throughout the application.": "ಈ ಭಾಷೆಯ ಆಯ್ಕೆ ಸಂಪೂರ್ಣ ಅಪ್ಲಿಕೇಶನ್‌ಗೆ ಅನ್ವಯಿಸುತ್ತದೆ.",
  "Select an area if known": "ತಿಳಿದಿದ್ದರೆ ಪ್ರದೇಶವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
  "Area or jurisdiction (optional)": "ಪ್ರದೇಶ ಅಥವಾ ವ್ಯಾಪ್ತಿ (ಐಚ್ಛಿಕ)",
  "Ward identifier (historical reference)": "ವಾರ್ಡ್ ಗುರುತು (ಐತಿಹಾಸಿಕ ಉಲ್ಲೇಖ)",
  "Historical locality reference (optional)": "ಐತಿಹಾಸಿಕ ಸ್ಥಳ ಉಲ್ಲೇಖ (ಐಚ್ಛಿಕ)",
  "Street or nearby landmark": "ರಸ್ತೆ ಅಥವಾ ಹತ್ತಿರದ ಗುರುತು",
  "For example: near the bus stand, opposite the school gate": "ಉದಾಹರಣೆ: ಬಸ್ ನಿಲ್ದಾಣದ ಬಳಿ, ಶಾಲೆಯ ಗೇಟಿನ ಎದುರು",
  "You can click the map to place a pin, or enter both coordinates below. The map does not show verified ward boundaries.":
    "ಪಿನ್ ಇರಿಸಲು ನಕ್ಷೆಯನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ ಅಥವಾ ಕೆಳಗೆ ಎರಡೂ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ನಮೂದಿಸಿ. ನಕ್ಷೆಯಲ್ಲಿ ಪರಿಶೀಲಿತ ವಾರ್ಡ್ ಗಡಿಗಳನ್ನು ತೋರಿಸುವುದಿಲ್ಲ.",
  "Interactive OpenStreetMap location map. Keyboard users can enter coordinates in the fields provided.":
    "ಸಂವಾದಾತ್ಮಕ OpenStreetMap ಸ್ಥಳ ನಕ್ಷೆ. ಕೀಬೋರ್ಡ್ ಬಳಕೆದಾರರು ನೀಡಿರುವ ಕ್ಷೇತ್ರಗಳಲ್ಲಿ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ನಮೂದಿಸಬಹುದು.",
  "OpenStreetMap location map showing the supplied location.": "ಒದಗಿಸಿದ ಸ್ಥಳವನ್ನು ತೋರಿಸುವ OpenStreetMap ನಕ್ಷೆ.",
  "Selected location map pin": "ಆಯ್ಕೆ ಮಾಡಿದ ಸ್ಥಳದ ನಕ್ಷೆ ಪಿನ್",
  "Latitude": "ಅಕ್ಷಾಂಶ",
  "Longitude": "ರೇಖಾಂಶ",
  "Map coordinates (optional)": "ನಕ್ಷೆಯ ನಿರ್ದೇಶಾಂಕಗಳು (ಐಚ್ಛಿಕ)",
  "Coordinates are optional. If entered, provide both values within the displayed ranges.":
    "ನಿರ್ದೇಶಾಂಕಗಳು ಐಚ್ಛಿಕ. ನಮೂದಿಸಿದರೆ ತೋರಿಸಿರುವ ಮಿತಿಗಳೊಳಗೆ ಎರಡೂ ಮೌಲ್ಯಗಳನ್ನು ನೀಡಿ.",
  "Enter both latitude and longitude, or leave both blank.": "ಅಕ್ಷಾಂಶ ಮತ್ತು ರೇಖಾಂಶ ಎರಡನ್ನೂ ನಮೂದಿಸಿ ಅಥವಾ ಎರಡನ್ನೂ ಖಾಲಿ ಬಿಡಿ.",
  "Enter a valid latitude from −90 to 90 and longitude from −180 to 180.":
    "ಅಕ್ಷಾಂಶ −90ರಿಂದ 90ರೊಳಗೆ ಮತ್ತು ರೇಖಾಂಶ −180ರಿಂದ 180ರೊಳಗೆ ಇರಲಿ.",
  "Clear map pin": "ನಕ್ಷೆ ಪಿನ್ ಅಳಿಸಿ",
  "Selected coordinates:": "ಆಯ್ಕೆ ಮಾಡಿದ ನಿರ್ದೇಶಾಂಕಗಳು:",
  "Loading map…": "ನಕ್ಷೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
  "Choose photo": "ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ",
  "Reading preview…": "ಪೂರ್ವವೀಕ್ಷಣೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
  "Remove photo": "ಫೋಟೋ ತೆಗೆದುಹಾಕಿ",
  "Selected photos": "ಆಯ್ಕೆ ಮಾಡಿದ ಫೋಟೋಗಳು",
  "Upload a valid JPG, PNG, or WebP image.": "ಮಾನ್ಯವಾದ JPG, PNG ಅಥವಾ WebP ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
  "The image exceeds the 5 MB file size limit.": "ಚಿತ್ರದ ಗಾತ್ರ 5 MB ಮಿತಿಯನ್ನು ಮೀರಿದೆ.",
  "The image file is empty.": "ಚಿತ್ರದ ಕಡತ ಖಾಲಿಯಾಗಿದೆ.",
  "Select a civic service category.": "ನಾಗರಿಕ ಸೇವೆಯ ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
  "Please check this field.": "ಈ ಕ್ಷೇತ್ರವನ್ನು ಪರಿಶೀಲಿಸಿ.",
  "Could not load the requested CivicProof data.": "ಕೋರಿದ CivicProof ಮಾಹಿತಿಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
  "Unable to complete this request. Please try again.": "ಈ ವಿನಂತಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "The CivicProof API is unavailable. Please try again later.": "CivicProof API ಲಭ್ಯವಿಲ್ಲ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "The image upload could not be completed.": "ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
  "Unable to upload the image. Start the CivicProof API and try again.": "ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. CivicProof API ಪ್ರಾರಂಭಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "Please review the highlighted fields before submitting:": "ಸಲ್ಲಿಸುವ ಮೊದಲು ಗುರುತಿಸಿದ ಕ್ಷೇತ್ರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ:",
  "Title must be at least 8 characters.": "ಶೀರ್ಷಿಕೆಯಲ್ಲಿ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳಿರಬೇಕು.",
  "Describe the problem and its impact.": "ಸಮಸ್ಯೆ ಮತ್ತು ಅದರ ಪರಿಣಾಮವನ್ನು ವಿವರಿಸಿ.",
  "Provide at least 20 characters so municipal staff can review the issue.":
    "ನಗರಸಭೆ ಸಿಬ್ಬಂದಿ ಪರಿಶೀಲಿಸಲು ಕನಿಷ್ಠ 20 ಅಕ್ಷರಗಳನ್ನು ನಮೂದಿಸಿ.",
  "Select a ward, historical locality, map pin, or enter a nearby landmark.":
    "ವಾರ್ಡ್, ಐತಿಹಾಸಿಕ ಸ್ಥಳ, ನಕ್ಷೆ ಪಿನ್ ಅಥವಾ ಹತ್ತಿರದ ಗುರುತನ್ನು ನಮೂದಿಸಿ.",
  "Submission failed. Please try again.": "ಸಲ್ಲಿಕೆ ವಿಫಲವಾಗಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "Image upload failed. Please try again.": "ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ವಿಫಲವಾಗಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "Could not save your changes. Please try again.": "ನಿಮ್ಮ ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "No reports match your current filters.": "ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಹೊಂದುವ ವರದಿಗಳಿಲ್ಲ.",
  "No records are available.": "ಯಾವುದೇ ದಾಖಲೆಗಳು ಲಭ್ಯವಿಲ್ಲ.",
  "Roads and footpaths": "ರಸ್ತೆಗಳು ಮತ್ತು ಪಾದಚಾರಿ ಮಾರ್ಗಗಳು",
  "Potholes, damaged road surfaces, broken kerbs, unsafe pedestrian walkways, and carriageway obstructions.":
    "ಗುಂಡಿಗಳು, ಹಾನಿಗೊಂಡ ರಸ್ತೆ ಮೇಲ್ಮೈ, ಮುರಿದ ಅಂಚುಗಳು, ಅಪಾಯಕಾರಿ ಪಾದಚಾರಿ ಮಾರ್ಗಗಳು ಮತ್ತು ರಸ್ತೆಯ ಅಡೆತಡೆಗಳು.",
  "Roadway & Footpath Maintenance Group": "ರಸ್ತೆ ಮತ್ತು ಪಾದಚಾರಿ ಮಾರ್ಗ ನಿರ್ವಹಣಾ ತಂಡ",
  "Drainage and stormwater": "ಚರಂಡಿ ಮತ್ತು ಮಳೆನೀರು",
  "Blocked roadside drains, stormwater overflow, culvert silting, and monsoon waterlogging spots.":
    "ರಸ್ತೆ ಬದಿಯ ಮುಚ್ಚಿದ ಚರಂಡಿಗಳು, ಮಳೆನೀರಿನ ಉಕ್ಕುವಿಕೆ, ಕಲ್ವರ್ಟ್‌ನಲ್ಲಿ ಹೂಳು ತುಂಬುವಿಕೆ ಮತ್ತು ಮಳೆಗಾಲದ ನೀರು ನಿಲ್ಲುವ ಸ್ಥಳಗಳು.",
  "Stormwater & Drainage Operations Group": "ಮಳೆನೀರು ಮತ್ತು ಚರಂಡಿ ಕಾರ್ಯಾಚರಣಾ ತಂಡ",
  "Solid waste management": "ಘನ ತ್ಯಾಜ್ಯ ನಿರ್ವಹಣೆ",
  "Missed waste collection, overflowing public bins, uncollected roadside dumping, and segregation gaps.":
    "ಕಸ ಸಂಗ್ರಹಿಸದಿರುವುದು, ತುಂಬಿ ಹರಿಯುವ ಸಾರ್ವಜನಿಕ ಕಸದ ಬುಟ್ಟಿಗಳು, ಸಂಗ್ರಹಿಸದ ರಸ್ತೆಬದಿಯ ಕಸ ಮತ್ತು ತ್ಯಾಜ್ಯ ವಿಂಗಡಣೆಯ ಕೊರತೆ.",
  "Solid Waste Collection & Sanitation Group": "ಘನ ತ್ಯಾಜ್ಯ ಸಂಗ್ರಹಣೆ ಮತ್ತು ನೈರ್ಮಲ್ಯ ತಂಡ",
  "Water supply": "ನೀರಿನ ಪೂರೈಕೆ",
  "Pipeline leaks, broken public taps, supply interruptions, and low-pressure distribution complaints.":
    "ಪೈಪ್‌ಲೈನ್ ಸೋರಿಕೆ, ಮುರಿದ ಸಾರ್ವಜನಿಕ ನಲ್ಲಿಗಳು, ನೀರು ಪೂರೈಕೆಯಲ್ಲಿ ವ್ಯತ್ಯಯ ಮತ್ತು ಕಡಿಮೆ ಒತ್ತಡದ ಪೂರೈಕೆ.",
  "Water Distribution Maintenance Group": "ನೀರು ವಿತರಣಾ ನಿರ್ವಹಣಾ ತಂಡ",
  "Street lighting": "ಬೀದಿ ದೀಪಗಳು",
  "Non-functioning streetlights, flickering poles, damaged junction boxes, and unlit pedestrian stretches.":
    "ಕೆಲಸ ಮಾಡದ ಬೀದಿ ದೀಪಗಳು, ಮಿನುಗುವ ದೀಪದ ಕಂಬಗಳು, ಹಾನಿಗೊಂಡ ಜಂಕ್ಷನ್ ಬಾಕ್ಸ್‌ಗಳು ಮತ್ತು ಬೆಳಕಿಲ್ಲದ ಪಾದಚಾರಿ ಮಾರ್ಗಗಳು.",
  "Public Street Lighting Group": "ಸಾರ್ವಜನಿಕ ಬೀದಿ ದೀಪಗಳ ತಂಡ",
  "Public sanitation": "ಸಾರ್ವಜನಿಕ ನೈರ್ಮಲ್ಯ",
  "Public toilet maintenance, open wastewater stagnation, and hygiene concerns around civic amenities.":
    "ಸಾರ್ವಜನಿಕ ಶೌಚಾಲಯ ನಿರ್ವಹಣೆ, ತೆರೆದ ಕೊಳಚೆ ನೀರು ನಿಲ್ಲುವಿಕೆ ಮತ್ತು ನಾಗರಿಕ ಸೌಲಭ್ಯಗಳ ಸುತ್ತಲಿನ ಸ್ವಚ್ಛತೆ ಸಮಸ್ಯೆಗಳು.",
  "Public Sanitation & Hygiene Group": "ಸಾರ್ವಜನಿಕ ನೈರ್ಮಲ್ಯ ಮತ್ತು ಸ್ವಚ್ಛತಾ ತಂಡ",
  "Parks and public spaces": "ಉದ್ಯಾನಗಳು ಮತ್ತು ಸಾರ್ವಜನಿಕ ಸ್ಥಳಗಳು",
  "Damaged park seating, overgrown civic grounds, broken fencing, and unsafe public recreation areas.":
    "ಹಾನಿಗೊಂಡ ಉದ್ಯಾನ ಆಸನಗಳು, ಬೆಳೆದಿರುವ ಸಾರ್ವಜನಿಕ ಆವರಣ, ಮುರಿದ ಬೇಲಿ ಮತ್ತು ಅಪಾಯಕಾರಿ ಮನರಂಜನಾ ಸ್ಥಳಗಳು.",
  "Parks & Public Grounds Group": "ಉದ್ಯಾನ ಮತ್ತು ಸಾರ್ವಜನಿಕ ಮೈದಾನಗಳ ತಂಡ",
  "Public infrastructure": "ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯ",
  "Damaged bus shelters, civic signage, retaining walls, public railings, and shared municipal assets.":
    "ಹಾನಿಗೊಂಡ ಬಸ್ ತಂಗುದಾಣಗಳು, ಸಾರ್ವಜನಿಕ ಫಲಕಗಳು, ತಡೆಗೋಡೆಗಳು, ಕೈಪಿಡಿಗಳು ಮತ್ತು ನಗರಸಭೆಯ ಸಾಮಾನ್ಯ ಆಸ್ತಿಗಳು.",
  "Civic Infrastructure Works Group": "ನಾಗರಿಕ ಮೂಲಸೌಕರ್ಯ ಕಾಮಗಾರಿಗಳ ತಂಡ",
  "Other civic issues": "ಇತರೆ ನಾಗರಿಕ ಸಮಸ್ಯೆಗಳು",
  "Civic concerns that do not clearly fit another supported service category and need officer routing.":
    "ಇತರ ಸೇವಾ ವರ್ಗಗಳಿಗೆ ಸ್ಪಷ್ಟವಾಗಿ ಹೊಂದದ ಮತ್ತು ಅಧಿಕಾರಿ ಪರಿಶೀಲನೆಗೆ ಕಳುಹಿಸಬೇಕಾದ ನಾಗರಿಕ ಸಮಸ್ಯೆಗಳು.",
  "Civic Issues Review & Routing Group": "ನಾಗರಿಕ ಸಮಸ್ಯೆಗಳ ಪರಿಶೀಲನೆ ಮತ್ತು ವಿಂಗಡಣಾ ತಂಡ",
  "1. Problem details": "1. ಸಮಸ್ಯೆಯ ವಿವರಗಳು",
  "Use plain, specific language so field staff can understand what needs attention.":
    "ಕ್ಷೇತ್ರ ಸಿಬ್ಬಂದಿಗೆ ಸಮಸ್ಯೆ ಅರ್ಥವಾಗಲು ಸರಳವಾಗಿ ಮತ್ತು ಸ್ಪಷ್ಟವಾಗಿ ಬರೆಯಿರಿ.",
  "Complaint title": "ದೂರಿನ ಶೀರ್ಷಿಕೆ",
  "For example: blocked drain near the bus stop": "ಉದಾಹರಣೆ: ಬಸ್ ನಿಲ್ದಾಣದ ಬಳಿ ಮುಚ್ಚಿದ ಚರಂಡಿ",
  "Civic service category": "ನಾಗರಿಕ ಸೇವೆಯ ವರ್ಗ",
  "Select a service category": "ಸೇವೆಯ ವರ್ಗ ಆಯ್ಕೆಮಾಡಿ",
  "Reported urgency": "ವರದಿ ಮಾಡಿದ ತುರ್ತು ಮಟ್ಟ",
  "This helps prioritize review. Municipal officers verify the final priority.":
    "ಇದು ಪರಿಶೀಲನೆಗೆ ಆದ್ಯತೆ ನೀಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ. ಅಂತಿಮ ಆದ್ಯತೆಯನ್ನು ನಗರಸಭೆ ಅಧಿಕಾರಿಗಳು ಪರಿಶೀಲಿಸುತ್ತಾರೆ.",
  "Detailed description": "ಸಮಸ್ಯೆಯ ಸಂಪೂರ್ಣ ವಿವರಣೆ",
  "Describe what happened, how long it has continued, and any safety or access impact.":
    "ಏನಾಯಿತು, ಎಷ್ಟು ಕಾಲದಿಂದ ಇದೆ ಮತ್ತು ಸುರಕ್ಷತೆ ಅಥವಾ ಸಂಚಾರಕ್ಕೆ ಯಾವ ಪರಿಣಾಮವಿದೆ ಎಂಬುದನ್ನು ವಿವರಿಸಿ.",
  "2. Photographic evidence": "2. ಛಾಯಾಚಿತ್ರ ಸಾಕ್ಷ್ಯ",
  "Add clear photos of the issue if available. Photos help staff inspect the reported condition; when connected, image contents are automatically analyzed by the AI vision provider.":
    "ಸಾಧ್ಯವಾದರೆ ಸಮಸ್ಯೆಯ ಸ್ಪಷ್ಟ ಫೋಟೋಗಳನ್ನು ಸೇರಿಸಿ. ಅವು ವರದಿ ಮಾಡಿದ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತವೆ; ಸಂಪರ್ಕಿತವಾದಾಗ ಚಿತ್ರದ ಒಳವಿಷಯವನ್ನು AI ದೃಷ್ಯ ಪೂರೈಕೆದಾರರ ಮೂಲಕ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತದೆ.",
  "Add photos (optional)": "ಫೋಟೋಗಳನ್ನು ಸೇರಿಸಿ (ಐಚ್ಛಿಕ)",
  "Title": "ಶೀರ್ಷಿಕೆ",
  "Location": "ಸ್ಥಳ",
  "Jurisdiction status": "ವ್ಯಾಪ್ತಿಯ ಸ್ಥಿತಿ",
  "3. Location and jurisdiction check": "3. ಸ್ಥಳ ಮತ್ತು ವ್ಯಾಪ್ತಿ ಪರಿಶೀಲನೆ",
  "Choose a historical ward or locality if known, enter a nearby landmark, or select a map pin.":
    "ತಿಳಿದಿದ್ದರೆ ಐತಿಹಾಸಿಕ ವಾರ್ಡ್ ಅಥವಾ ಸ್ಥಳ ಆಯ್ಕೆಮಾಡಿ, ಹತ್ತಿರದ ಗುರುತು ನಮೂದಿಸಿ ಅಥವಾ ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಆಯ್ಕೆಮಾಡಿ.",
  "This demonstration report and uploaded images are saved by the CivicProof backend.":
    "ಈ ಪ್ರದರ್ಶನ ವರದಿ ಮತ್ತು ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಚಿತ್ರಗಳನ್ನು CivicProof ಬ್ಯಾಕೆಂಡ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ.",
  "Cancel": "ರದ್ದುಮಾಡಿ",
  "Submit complaint": "ದೂರು ಸಲ್ಲಿಸಿ",
  "Submitting report…": "ವರದಿ ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ…",
  "Complaint recorded:": "ದೂರು ದಾಖಲಾಗಿದೆ:",
  "Your report is saved to the backend and available in your Citizen Portal and tracking page.":
    "ನಿಮ್ಮ ವರದಿಯನ್ನು ಬ್ಯಾಕೆಂಡ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ. ನಾಗರಿಕರ ಪೋರ್ಟಲ್ ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್ ಪುಟದಲ್ಲಿ ನೋಡಬಹುದು.",
  "Track this complaint": "ಈ ದೂರಿನ ಸ್ಥಿತಿ ನೋಡಿ",
  "View My complaints": "ನನ್ನ ದೂರುಗಳನ್ನು ನೋಡಿ",
  "Submit another report": "ಇನ್ನೊಂದು ವರದಿ ಸಲ್ಲಿಸಿ",
  "Enter a short complaint title.": "ದೂರಿಗೆ ಚಿಕ್ಕ ಶೀರ್ಷಿಕೆ ನಮೂದಿಸಿ.",
  "Describe the issue clearly, add a photo if available, and provide location details. Unverified ward boundaries are never auto-assigned.":
    "ಸಮಸ್ಯೆಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ವಿವರಿಸಿ, ಸಾಧ್ಯವಾದರೆ ಫೋಟೋ ಸೇರಿಸಿ ಮತ್ತು ಸ್ಥಳದ ವಿವರ ನೀಡಿ. ಪರಿಶೀಲಿಸದ ವಾರ್ಡ್ ಗಡಿಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ನಿಯೋಜಿಸುವುದಿಲ್ಲ.",
  "Synthetic demonstration workflow": "ಕೃತಕ ಪ್ರದರ್ಶನ ಕಾರ್ಯವಿಧಾನ",
  "Synthetic demo reference ID": "ಕೃತಕ ಪ್ರದರ್ಶನ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ",
  "Municipal Council": "ಮಹಾನಗರ ಪಾಲಿಕೆ",
  "Unable to save your report to the CivicProof API. Please try again.":
    "ನಿಮ್ಮ ವರದಿಯನ್ನು CivicProof APIಗೆ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "Upload photo": "ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
  "Drop an image here or browse files": "ಚಿತ್ರವನ್ನು ಇಲ್ಲಿ ಬಿಡಿ ಅಥವಾ ಕಡತಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ",
  "Maximum 3 photos, 5 MB each. JPG, PNG, or WebP.": "ಗರಿಷ್ಠ 3 ಫೋಟೋಗಳು; ಪ್ರತಿಯೊಂದೂ 5 MB. JPG, PNG ಅಥವಾ WebP.",
  "Remove": "ತೆಗೆದುಹಾಕಿ",
  "Map location": "ನಕ್ಷೆಯ ಸ್ಥಳ",
  "Place pin on map": "ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಇರಿಸಿ",
  "Unknown": "ತಿಳಿದಿಲ್ಲ",
  "Awaiting Citizen Verification": "ನಾಗರಿಕರ ಪರಿಶೀಲನೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ",
  "Discrepancy Flagged for Human Review": "ವ್ಯತ್ಯಾಸ ಗುರುತಿಸಲಾಗಿದೆ; ಮಾನವ ಪರಿಶೀಲನೆ ಅಗತ್ಯ",
  "Confirmed by Citizen": "ನಾಗರಿಕರು ದೃಢಪಡಿಸಿದ್ದಾರೆ",
  "Reopened by Citizen": "ನಾಗರಿಕರು ಮರುತೆರೆದಿದ್ದಾರೆ",
  "Resolution evidence is awaiting your review.": "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯ ನಿಮ್ಮ ಪರಿಶೀಲನೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ.",
  "Confirm resolution": "ಪರಿಹಾರ ದೃಢಪಡಿಸಿ",
  "Request reopening": "ಮರುತೆರೆಯಲು ವಿನಂತಿಸಿ",
  "Provide a reason for reopening": "ಮರುತೆರೆಯಲು ಕಾರಣ ನೀಡಿ",
  "Resolution confirmation saved to the CivicProof backend.": "ಪರಿಹಾರ ದೃಢೀಕರಣವನ್ನು CivicProof ಬ್ಯಾಕೆಂಡ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.",
  "Complaint reopened in the CivicProof backend.": "ದೂರನ್ನು CivicProof ಬ್ಯಾಕೆಂಡ್‌ನಲ್ಲಿ ಮರುತೆರೆಯಲಾಗಿದೆ.",
  "Your response could not be recorded.": "ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆಯನ್ನು ದಾಖಲಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
  "Independent Civic Prototype": "ಸ್ವತಂತ್ರ ನಾಗರಿಕ ಸೇವಾ ಮಾದರಿ",
  "Report a local problem. Follow its progress. Verify the repair.":
    "ಸ್ಥಳೀಯ ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ. ಪ್ರಗತಿಯನ್ನು ನೋಡಿ. ದುರಸ್ತಿ ಪರಿಶೀಲಿಸಿ.",
  "CivicProof AI gives residents and municipal officers in":
    "CivicProof AI ನಿವಾಸಿಗಳು ಮತ್ತು ನಗರಸಭೆ ಅಧಿಕಾರಿಗಳಿಗೆ",
  "No fake statistics or unverified municipal claims. Demonstration records are clearly labeled as synthetic data.":
    "ಕೃತಕ ಅಂಕಿಅಂಶಗಳು ಅಥವಾ ಪರಿಶೀಲಿಸದ ನಗರಸಭೆ ಹೇಳಿಕೆಗಳಿಲ್ಲ. ಪ್ರದರ್ಶನ ದಾಖಲೆಗಳನ್ನು ಕೃತಕ ಮಾಹಿತಿ ಎಂದು ಸ್ಪಷ್ಟವಾಗಿ ಗುರುತಿಸಲಾಗಿದೆ.",
  "Accountability Chain": "ಹೊಣೆಗಾರಿಕೆಯ ಸರಣಿ",
  "Illustrative workflow (synthetic demonstration example)": "ವಿವರಣಾತ್ಮಕ ಕಾರ್ಯವಿಧಾನ (ಕೃತಕ ಪ್ರದರ್ಶನ ಉದಾಹರಣೆ)",
  "Demo Flow": "ಪ್ರದರ್ಶನ ಕ್ರಮ",
  "Citizen report": "ನಾಗರಿಕರ ವರದಿ",
  "Masthikatte Road (Ward 14 — Historical reference)": "ಮಸ್ತಿಕಟ್ಟೆ ರಸ್ತೆ (ವಾರ್ಡ್ 14 — ಐತಿಹಾಸಿಕ ಉಲ್ಲೇಖ)",
  "AI triage assistance": "AI ನೆರವಿನ ಪ್ರಾಥಮಿಕ ಪರಿಶೀಲನೆ",
  "Suggests Drainage & stormwater · Pending officer review": "ಚರಂಡಿ ಮತ್ತು ಮಳೆನೀರು ಸೇವೆಯನ್ನು ಸೂಚಿಸುತ್ತದೆ · ಅಧಿಕಾರಿ ಪರಿಶೀಲನೆ ಬಾಕಿ",
  "Officer assignment": "ಅಧಿಕಾರಿ ನಿಯೋಜನೆ",
  "Stormwater & Drainage Operations Group inspects site": "ಮಳೆನೀರು ಮತ್ತು ಚರಂಡಿ ಕಾರ್ಯಾಚರಣಾ ತಂಡ ಸ್ಥಳ ಪರಿಶೀಲಿಸುತ್ತದೆ",
  "Resolution evidence": "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯ",
  "After-repair photo & timestamp logged for review": "ದುರಸ್ತಿ ನಂತರದ ಫೋಟೋ ಮತ್ತು ಸಮಯವನ್ನು ಪರಿಶೀಲನೆಗೆ ದಾಖಲಿಸಲಾಗಿದೆ",
  "Citizen confirmation": "ನಾಗರಿಕರ ದೃಢೀಕರಣ",
  "Reporter compares before/after evidence & confirms or reopens": "ವರದಿ ಮಾಡಿದವರು ಮೊದಲು ಮತ್ತು ನಂತರದ ಸಾಕ್ಷ್ಯವನ್ನು ಹೋಲಿಸಿ ದೃಢಪಡಿಸುತ್ತಾರೆ ಅಥವಾ ದೂರನ್ನು ಮರುತೆರೆಯುತ್ತಾರೆ",
  "Decision support": "ನಿರ್ಧಾರಕ್ಕೆ ನೆರವು",
  "How CivicProof AI works": "CivicProof AI ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ",
  "Five documented steps from report to verified repair": "ವರದಿಯಿಂದ ಪರಿಶೀಲಿತ ದುರಸ್ತಿವರೆಗೆ ದಾಖಲಾದ ಐದು ಹಂತಗಳು",
  "Every stage creates an auditable record shared between citizens and municipal staff, replacing opaque ticket closures with visible proof.":
    "ಪ್ರತಿ ಹಂತದಲ್ಲೂ ನಾಗರಿಕರು ಮತ್ತು ನಗರಸಭೆ ಸಿಬ್ಬಂದಿ ನೋಡಬಹುದಾದ ಪರಿಶೀಲನೀಯ ದಾಖಲೆ ಸೃಷ್ಟಿಯಾಗುತ್ತದೆ; ಸ್ಪಷ್ಟವಲ್ಲದ ದೂರು ಮುಚ್ಚುವಿಕೆಗೆ ಬದಲಾಗಿ ಸಾಕ್ಷ್ಯ ದೊರೆಯುತ್ತದೆ.",
  "Citizen reports a problem": "ನಾಗರಿಕರು ಸಮಸ್ಯೆ ವರದಿ ಮಾಡುತ್ತಾರೆ",
  "Describe the infrastructure issue, attach a photograph, and choose a ward, historical locality reference, or OpenStreetMap pin.":
    "ಮೂಲಸೌಕರ್ಯ ಸಮಸ್ಯೆಯನ್ನು ವಿವರಿಸಿ, ಫೋಟೋ ಸೇರಿಸಿ ಮತ್ತು ವಾರ್ಡ್, ಐತಿಹಾಸಿಕ ಸ್ಥಳ ಉಲ್ಲೇಖ ಅಥವಾ OpenStreetMap ಪಿನ್ ಆಯ್ಕೆಮಾಡಿ.",
  "Outside TMC limits trigger a jurisdiction verification notice.": "ನಗರಸಭೆ ವ್ಯಾಪ್ತಿಯ ಹೊರಗಿನ ಸ್ಥಳಗಳಿಗೆ ವ್ಯಾಪ್ತಿ ಪರಿಶೀಲನೆ ಸೂಚನೆ ತೋರಿಸಲಾಗುತ್ತದೆ.",
  "AI assists with analysis": "AI ವಿಶ್ಲೇಷಣೆಗೆ ನೆರವಾಗುತ್ತದೆ",
  "When connected, AI suggests a service category, severity rationale, extracted details, and missing information to speed up triage.":
    "ಸಂಪರ್ಕಿತವಾಗಿದ್ದಾಗ, ಪ್ರಾಥಮಿಕ ಪರಿಶೀಲನೆಗೆ ನೆರವಾಗಲು AI ಸೇವಾ ವರ್ಗ, ತೀವ್ರತೆಯ ಕಾರಣ, ಪತ್ತೆಹಚ್ಚಿದ ವಿವರಗಳು ಮತ್ತು ಕಾಣೆಯಾದ ಮಾಹಿತಿಯನ್ನು ಸೂಚಿಸುತ್ತದೆ.",
  "Assists review—never overrides municipal officer judgment.": "ಪರಿಶೀಲನೆಗೆ ನೆರವಾಗುತ್ತದೆ; ನಗರಸಭೆ ಅಧಿಕಾರಿಯ ನಿರ್ಧಾರವನ್ನು ಎಂದಿಗೂ ಬದಲಿಸುವುದಿಲ್ಲ.",
  "Municipal officer reviews and acts": "ನಗರಸಭೆ ಅಧಿಕಾರಿ ಪರಿಶೀಲಿಸಿ ಕ್ರಮ ಕೈಗೊಳ್ಳುತ್ತಾರೆ",
  "Officers inspect the report, confirm or adjust the service category, assign a functional service group, and post transparent status updates.":
    "ಅಧಿಕಾರಿಗಳು ವರದಿಯನ್ನು ಪರಿಶೀಲಿಸಿ, ಸೇವಾ ವರ್ಗವನ್ನು ದೃಢಪಡಿಸುತ್ತಾರೆ ಅಥವಾ ಬದಲಿಸುತ್ತಾರೆ, ಸೇವಾ ತಂಡವನ್ನು ನಿಯೋಜಿಸುತ್ತಾರೆ ಮತ್ತು ಸ್ಥಿತಿಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ನವೀಕರಿಸುತ್ತಾರೆ.",
  "Trackable across Submitted, Under Review, Assigned, and In Progress.":
    "ಸಲ್ಲಿಸಲಾಗಿದೆ, ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ, ನಿಯೋಜಿಸಲಾಗಿದೆ ಮತ್ತು ಪ್ರಗತಿಯಲ್ಲಿದೆ ಎಂಬ ಹಂತಗಳನ್ನು ಅನುಸರಿಸಬಹುದು.",
  "Resolution evidence is submitted": "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯ ಸಲ್ಲಿಸಲಾಗುತ್ತದೆ",
  "After repair work, the officer uploads an after-work photograph, summary note, and submission timestamp for side-by-side inspection.":
    "ದುರಸ್ತಿ ನಂತರ ಅಧಿಕಾರಿ ಫೋಟೋ, ಸಾರಾಂಶ ಟಿಪ್ಪಣಿ ಮತ್ತು ಸಲ್ಲಿಸಿದ ಸಮಯವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡುತ್ತಾರೆ; ಇವುಗಳನ್ನು ಹೋಲಿಸಿ ಪರಿಶೀಲಿಸಬಹುದು.",
  "Any location or metadata gaps are surfaced for human review.": "ಸ್ಥಳ ಅಥವಾ ಮೆಟಾಡೇಟಾದ ಕೊರತೆಗಳನ್ನು ಮಾನವ ಪರಿಶೀಲನೆಗೆ ತೋರಿಸಲಾಗುತ್ತದೆ.",
  "Citizen verifies the outcome": "ನಾಗರಿಕರು ಫಲಿತಾಂಶ ಪರಿಶೀಲಿಸುತ್ತಾರೆ",
  "The original reporter compares before-and-after evidence and either confirms the repair or reopens the complaint with feedback.":
    "ಮೂಲ ದೂರುದಾರರು ದುರಸ್ತಿಗೂ ಮುನ್ನ ಮತ್ತು ನಂತರದ ಸಾಕ್ಷ್ಯವನ್ನು ಹೋಲಿಸಿ, ದುರಸ್ತಿಯನ್ನು ದೃಢಪಡಿಸುತ್ತಾರೆ ಅಥವಾ ಪ್ರತಿಕ್ರಿಯೆಯೊಂದಿಗೆ ದೂರನ್ನು ಮರುತೆರೆಯುತ್ತಾರೆ.",
  "Closes the loop on public infrastructure accountability.": "ಸಾರ್ವಜನಿಕ ಮೂಲಸೌಕರ್ಯದ ಹೊಣೆಗಾರಿಕೆಯ ಪ್ರಕ್ರಿಯೆಯನ್ನು ಪೂರ್ಣಗೊಳಿಸುತ್ತದೆ.",
  "Designed for both sides of public service": "ಸಾರ್ವಜನಿಕ ಸೇವೆಯ ಎರಡೂ ಬದಿಗಳಿಗೆ ರೂಪಿಸಲಾಗಿದೆ",
  "Clear tools for residents and municipal officers": "ನಿವಾಸಿಗಳು ಮತ್ತು ನಗರಸಭೆ ಅಧಿಕಾರಿಗಳಿಗೆ ಸ್ಪಷ್ಟ ಸಾಧನಗಳು",
  "For Citizens": "ನಾಗರಿಕರಿಗಾಗಿ",
  "Simple reporting and verifiable follow-through": "ಸರಳ ವರದಿ ಮತ್ತು ಪರಿಶೀಲಿಸಬಹುದಾದ ಅನುಸರಣೆ",
  "Submit structured issues with photo previews, category tags, and map pins.":
    "ಫೋಟೋ ಪೂರ್ವವೀಕ್ಷಣೆ, ವರ್ಗ ಗುರುತು ಮತ್ತು ನಕ್ಷೆ ಪಿನ್‌ಗಳೊಂದಿಗೆ ಸಮಸ್ಯೆಗಳನ್ನು ಸಲ್ಲಿಸಿ.",
  "Select numbered wards (Ward 1–23) or historical locality references without guesswork.":
    "ಊಹಿಸದೆ ಸಂಖ್ಯೆಯ ವಾರ್ಡ್‌ಗಳು (ವಾರ್ಡ್ 1–23) ಅಥವಾ ಐತಿಹಾಸಿಕ ಸ್ಥಳ ಉಲ್ಲೇಖಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
  "Follow clear status history from Submitted through Under Review, Assigned, In Progress, and Resolved.":
    "ಸಲ್ಲಿಸಲಾಗಿದೆ ಇಂದ ಪರಿಶೀಲನೆ, ನಿಯೋಜನೆ, ಪ್ರಗತಿ ಮತ್ತು ಪರಿಹಾರವರೆಗೆ ಸ್ಥಿತಿಯ ಇತಿಹಾಸವನ್ನು ನೋಡಿ.",
  "Inspect before-and-after repair photos and confirm or reopen unresolved work.":
    "ದುರಸ್ತಿಗೂ ಮುನ್ನ ಮತ್ತು ನಂತರದ ಫೋಟೋಗಳನ್ನು ಪರಿಶೀಲಿಸಿ; ಪರಿಹಾರವಾಗದಿದ್ದರೆ ದೃಢಪಡಿಸಿ ಅಥವಾ ಮರುತೆರೆಯಿರಿ.",
  "For Municipal Officers": "ನಗರಸಭೆ ಅಧಿಕಾರಿಗಳಿಗಾಗಿ",
  "Practical triage, service routing, and evidence logging": "ಪ್ರಾಯೋಗಿಕ ಪರಿಶೀಲನೆ, ಸೇವಾ ವಿಂಗಡಣೆ ಮತ್ತು ಸಾಕ್ಷ್ಯ ದಾಖಲಾತಿ",
  "Triage an organized queue filterable by category, ward number, historical locality, and status.":
    "ವರ್ಗ, ವಾರ್ಡ್ ಸಂಖ್ಯೆ, ಐತಿಹಾಸಿಕ ಸ್ಥಳ ಮತ್ತು ಸ್ಥಿತಿಯ ಮೂಲಕ ವಿಂಗಡಿಸಬಹುದಾದ ದೂರುಗಳ ಪಟ್ಟಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.",
  "Review AI category and priority suggestions with missing-info prompts—while keeping final judgment with officers.":
    "ಕಾಣೆಯಾದ ಮಾಹಿತಿಯ ಸೂಚನೆಗಳೊಂದಿಗೆ AI ವರ್ಗ ಮತ್ತು ಆದ್ಯತಾ ಸಲಹೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ; ಅಂತಿಮ ನಿರ್ಧಾರ ಅಧಿಕಾರಿಗಳದ್ದೇ.",
  "Route issues using clear functional service groups and configurable demonstration SLA targets.":
    "ಸ್ಪಷ್ಟ ಸೇವಾ ತಂಡಗಳು ಮತ್ತು ಸಂರಚಿಸಬಹುದಾದ ಪ್ರದರ್ಶನ SLA ಗುರಿಗಳ ಮೂಲಕ ಸಮಸ್ಯೆಗಳನ್ನು ವಿಂಗಡಿಸಿ.",
  "Submit timestamped resolution evidence directly from the workbench for transparent closure.":
    "ಪಾರದರ್ಶಕವಾಗಿ ದೂರು ಮುಚ್ಚಲು ಕಾರ್ಯಕ್ಷೇತ್ರದಿಂದಲೇ ಸಮಯದ ಗುರುತಿರುವ ಪರಿಹಾರ ಸಾಕ್ಷ್ಯ ಸಲ್ಲಿಸಿ.",
  "Evidence-based resolution verification": "ಸಾಕ್ಷ್ಯಾಧಾರಿತ ಪರಿಹಾರ ಪರಿಶೀಲನೆ",
  "Marking a complaint resolved is not the end of the record. Officers attach an after-work photograph alongside the original citizen photo, submission time, and location context when reliably available.":
    "ದೂರನ್ನು ಪರಿಹರಿಸಲಾಗಿದೆ ಎಂದು ಗುರುತಿಸುವುದರಿಂದ ದಾಖಲೆ ಮುಗಿಯುವುದಿಲ್ಲ. ವಿಶ್ವಾಸಾರ್ಹವಾಗಿ ಲಭ್ಯವಿದ್ದರೆ, ಅಧಿಕಾರಿಗಳು ಮೂಲ ನಾಗರಿಕ ಫೋಟೋದ ಜೊತೆಗೆ ಕೆಲಸದ ನಂತರದ ಫೋಟೋ, ಸಲ್ಲಿಸಿದ ಸಮಯ ಮತ್ತು ಸ್ಥಳದ ವಿವರವನ್ನು ಸೇರಿಸುತ್ತಾರೆ.",
  "Before & After Review": "ಮೊದಲು ಮತ್ತು ನಂತರದ ಪರಿಶೀಲನೆ",
  "Citizens inspect side-by-side photographs and either confirm the repair or reopen the ticket with specific feedback.":
    "ನಾಗರಿಕರು ಜೊತೆಯಲ್ಲಿರುವ ಫೋಟೋಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ದುರಸ್ತಿಯನ್ನು ದೃಢಪಡಿಸಬಹುದು ಅಥವಾ ಸ್ಪಷ್ಟ ಪ್ರತಿಕ್ರಿಯೆಯೊಂದಿಗೆ ದೂರನ್ನು ಮರುತೆರೆಯಬಹುದು.",
  "Human-Reviewed Discrepancies": "ಮಾನವ ಪರಿಶೀಲನೆಯ ವ್ಯತ್ಯಾಸಗಳು",
  "Missing coordinates or unclear evidence are flagged neutrally for human review—never making automated fraud accusations.":
    "ನಿರ್ದೇಶಾಂಕಗಳ ಕೊರತೆ ಅಥವಾ ಅಸ್ಪಷ್ಟ ಸಾಕ್ಷ್ಯವನ್ನು ತಟಸ್ಥವಾಗಿ ಮಾನವ ಪರಿಶೀಲನೆಗೆ ಗುರುತಿಸಲಾಗುತ್ತದೆ; ಸ್ವಯಂಚಾಲಿತ ವಂಚನೆ ಆರೋಪ ಮಾಡುವುದಿಲ್ಲ.",
  "Public visibility across municipalities": "ಮಹಾನಗರ ಪಾಲಿಕೆಗಳಾದ್ಯಂತ ಸಾರ್ವಜನಿಕ ಮಾಹಿತಿ",
  "CivicPulse surfaces recurring infrastructure bottlenecks—stormwater drains, road stretches, waste hotspots, and streetlight outages—on an OpenStreetMap view and category trend charts.":
    "CivicPulse ನಲ್ಲಿ ಮಳೆನೀರು ಚರಂಡಿ, ರಸ್ತೆ ಭಾಗಗಳು, ತ್ಯಾಜ್ಯ ಹೆಚ್ಚಿರುವ ಸ್ಥಳಗಳು ಮತ್ತು ಬೀದಿ ದೀಪಗಳ ವ್ಯತ್ಯಯಗಳಂತಹ ಪುನರಾವರ್ತಿತ ಸಮಸ್ಯೆಗಳನ್ನು OpenStreetMap ಮತ್ತು ವರ್ಗದ ಪ್ರವೃತ್ತಿ ಚಾರ್ಟ್‌ಗಳಲ್ಲಿ ತೋರಿಸಲಾಗುತ್ತದೆ.",
  "OpenStreetMap Issue View": "OpenStreetMap ಸಮಸ್ಯೆಗಳ ನೋಟ",
  "Inspect reported locations across municipalities without drawing unverified or imaginary ward boundary polygons.":
    "ಪರಿಶೀಲಿಸದ ಅಥವಾ ಕಲ್ಪಿತ ವಾರ್ಡ್ ಗಡಿಗಳನ್ನು ಚಿತ್ರಿಸದೆ ಮಹಾನಗರ ಪಾಲಿಕೆಗಳ ವರದಿ ಮಾಡಿದ ಸ್ಥಳಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
  "Synthetic Demo Analytics": "ಕೃತಕ ಪ್ರದರ್ಶನ ವಿಶ್ಲೇಷಣೆ",
  "All demonstration charts are clearly labeled as synthetic data and never presented as official municipal metrics.":
    "ಎಲ್ಲಾ ಪ್ರದರ್ಶನ ಚಾರ್ಟ್‌ಗಳನ್ನು ಕೃತಕ ಮಾಹಿತಿ ಎಂದು ಸ್ಪಷ್ಟವಾಗಿ ಗುರುತಿಸվումುತ್ತದೆ; ಅಧಿಕೃತ ಮಹಾನಗರ ಪಾಲಿಕೆ ಅಂಕಿಅಂಶಗಳೆಂದು ತೋರಿಸಲಾಗುವುದಿಲ್ಲ.",
  "Local grounding & data transparency": "ಸ್ಥಳೀಯ ಮಾಹಿತಿ ಮತ್ತು ದತ್ತಾಂಶದ ಪಾರದರ್ಶಕತೆ",
  "Configured for": "ಇದಕ್ಕಾಗಿ ಸಂರಚಿಸಲಾಗಿದೆ:",
  "Local context is driven by a centralized configuration layer for":
    "ಸ್ಥಳೀಯ ಹಿನ್ನೆಲೆಯು ಈ ಪ್ರದೇಶಕ್ಕೆ ಕೇಂದ್ರೀಕೃತ ಸಂರಚನೆಯ ಮೂಲಕ ನಿರ್ವಹಿಸಲಾಗುತ್ತದೆ:",
  "Numbered Wards": "ಸಂಖ್ಯೆಯ ವಾರ್ಡ್‌ಗಳು",
  "Census of India records document Ward 1 through Ward 23 for": "ಭಾರತದ ಜನಗಣತಿ ದಾಖಲೆಗಳಲ್ಲಿ ಈ ಸಂಸ್ಥೆಗೆ ವಾರ್ಡ್ 1ರಿಂದ 23ರವರೆಗೆ ದಾಖಲಾಗಿದೆ:",
  "Current delimitation and boundary polygons remain marked": "ಪ್ರಸ್ತುತ ವಾರ್ಡ್ ಮರುವಿಂಗಡಣೆ ಮತ್ತು ಗಡಿ ನಕ್ಷೆಗಳು ಹೀಗೆ ಗುರುತಿಸಲ್ಪಟ್ಟಿವೆ:",
  "Historical Locality References": "ಐತಿಹಾಸಿಕ ಸ್ಥಳ ಉಲ್ಲೇಖಗಳು",
  "Includes": "ಇವುಗಳನ್ನು ಒಳಗೊಂಡಿದೆ:",
  "and more—kept distinct from official ward names. Wards without supplied locality data show numbered identifiers only.":
    "ಮತ್ತು ಇತರೆ ಉಲ್ಲೇಖಗಳು — ಇವುಗಳನ್ನು ಅಧಿಕೃತ ವಾರ್ಡ್ ಹೆಸರುಗಳಿಂದ ಪ್ರತ್ಯೇಕವಾಗಿ ಇರಿಸಲಾಗಿದೆ. ಸ್ಥಳದ ಮಾಹಿತಿ ಇಲ್ಲದ ವಾರ್ಡ್‌ಗಳಿಗೆ ಸಂಖ್ಯೆ ಮಾತ್ರ ತೋರಿಸಲಾಗುತ್ತದೆ.",
  "Local Planning Area Safeguard": "ಸ್ಥಳೀಯ ಯೋಜನಾ ಪ್ರದೇಶದ ಸುರಕ್ಷತಾ ನಿಯಮ",
  "display": "ತೋರಿಸುತ್ತವೆ",
  "and are never auto-assigned to municipal wards.": "ಮತ್ತು ಮಹಾನಗರ ಪಾಲಿಕೆಗಳಿಗೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ನಿಯೋಜಿಸಲಾಗುವುದಿಲ್ಲ.",
  "Application categories routed to functional service groups without inventing formal municipal department names.":
    "ಅಧಿಕೃತ ನಗರಸಭೆ ಇಲಾಖೆಗಳ ಹೆಸರುಗಳನ್ನು ಕಲ್ಪಿಸದೆ, ಅಪ್ಲಿಕೇಶನ್ ವರ್ಗಗಳನ್ನು ಕಾರ್ಯಾತ್ಮಕ ಸೇವಾ ತಂಡಗಳಿಗೆ ಕಳುಹಿಸಲಾಗುತ್ತದೆ.",
  "Configured demonstration SLA target": "ಸಂರಚಿಸಿದ ಪ್ರದರ್ಶನ SLA ಗುರಿ",
  "The source record remains in English.": "ಮೂಲ ದಾಖಲೆಯನ್ನು ಮೂಲ ಭಾಷೆಯಲ್ಲಿಯೇ ಉಳಿಸಲಾಗಿದೆ.",
  "Unsure / Outside municipal area": "ಖಚಿತವಿಲ್ಲ / ಮಹಾನಗರ ಪಾಲಿಕೆ ವ್ಯಾಪ್ತಿಯ ಹೊರಗೆ",
  "Not sure / Leave ward unassigned": "ಖಚಿತವಿಲ್ಲ / ವಾರ್ಡ್ ನಿಯೋಜಿಸದೆ ಬಿಡಿ",
  "Select a historical locality reference (if applicable)": "ಅನ್ವಯಿಸಿದರೆ ಐತಿಹಾಸಿಕ ಸ್ಥಳ ಉಲ್ಲೇಖ ಆಯ್ಕೆಮಾಡಿ",
  "Historical municipal works references only; not official ward names.": "ಐತಿಹಾಸಿಕ ನಗರಸಭೆ ಕಾಮಗಾರಿಗಳ ಉಲ್ಲೇಖಗಳು ಮಾತ್ರ; ಅಧಿಕೃತ ವಾರ್ಡ್ ಹೆಸರುಗಳಲ್ಲ.",
  "boundary awaiting verification": "ಗಡಿ ಪರಿಶೀಲನೆ ಬಾಕಿಯಿದೆ",
  "This location is pending verification or may be outside the verified municipal boundary. It will not be assigned to a municipal ward until confirmed.":
    "ಈ ಸ್ಥಳದ ವ್ಯಾಪ್ತಿ ಪರಿಶೀಲನೆ ಬಾಕಿಯಿದೆ ಅಥವಾ ಪರಿಶೀಲಿತ ಮಹಾನಗರ ಪಾಲಿಕೆ ಗಡಿಯ ಹೊರಗಿರಬಹುದು. ದೃಢೀಕರಣದವರೆಗೆ ಇದನ್ನು ಮಹಾನಗರ ಪಾಲಿಕೆ ವಾರ್ಡ್‌ಗೆ ನಿಯೋಜಿಸುವುದಿಲ್ಲ.",
  "Municipal area": "ನಗರ ಪ್ರದೇಶ",
  "Parts of nearby village": " ಹತ್ತிரದ ಗ್ರಾಮದ ಕೆಲವು ಭಾಗಗಳು",
  "Parts of adjacent village": " సమీపದ ಗ್ರಾಮದ ಕೆಲವು ಭಾಗಗಳು",
  "Parts of outer village": " ಹೊರದ ಗ್ರಾಮದ ಕೆಲವು ಭಾಗಗಳು",
  "Parts of eastern village": " ಪೂರ್ವದ ಗ್ರಾಮದ ಕೆಲವು ಭಾಗಗಳು",
  "Core urban area within Municipal Council.":
    "ಮಹಾನಗರ ಪಾಲಿಕೆಯ ವ್ಯಾಪ್ತಿಯೊಳಗಿನ ಪ್ರಮುಖ ನಗರ ಪ್ರದೇಶ.",
  "Included in the wider Local Planning Area outside core municipal limits.":
    "ಮಹಾನಗರ ಪಾಲಿಕೆಯ ಪ್ರಮುಖ ವ್ಯಾಪ್ತಿಯ ಹೊರಗಿನ ವಿಶಾಲ ಸ್ಥಳೀಯ ಯೋಜನಾ ಪ್ರದೇಶದಲ್ಲಿ ಸೇರಿದೆ.",
  "Official district portal reference": "ಅಧಿಕೃತ ಜಿಲ್ಲಾ ಪೋರ್ಟಲ್ ಉಲ್ಲೇಖ",
  "District-listed portal URL": "ಜಿಲ್ಲಾ ಪಟ್ಟಿಯಲ್ಲಿರುವ ಪೋರ್ಟಲ್ ವಿಳಾಸ",
  "Historical Census catalog record": "ಐತಿಹಾಸಿಕ ಜನಗಣತಿ ದಾಖಲೆಪಟ್ಟಿ ಉಲ್ಲೇಖ",
  "Confirms Municipal Council under district urban local body listings.":
    "ಜಿಲ್ಲೆಯ ನಗರ ಸ್ಥಳೀಯ ಸಂಸ್ಥೆಗಳ ಪಟ್ಟಿಯಲ್ಲಿ ಮಹಾನಗರ ಪಾಲಿಕೆ ಇರುವುದನ್ನು ದೃಢಪಡಿಸುತ್ತದೆ.",
  "District-level administrative map reference for taluks including this municipality.":
    "ಈ ಪಲ್ಯ ಸೇರಿದಂತೆ ಜಿಲ್ಲೆಯ ತಾಲೂಕುಗಳ ಆಡಳಿತಾತ್ಮಕ ನಕ್ಷೆಯ ಉಲ್ಲೇಖ.",
  "Official district collectorate and administrative authority reference.":
    "ಅಧಿಕೃತ ಜಿಲ್ಲಾ ಜಿಲ್ಲಾಧಿಕಾರಿ ಕಚೇರಿ ಮತ್ತು ಆಡಳಿತ ಪ್ರಾಧಿಕಾರದ ಉಲ್ಲೇಖ.",
  "Listed by Dakshina Kannada district portal; current ward delimitation and department directory require live verification.":
    "ದಕ್ಷಿಣ ಕನ್ನಡ ಜಿಲ್ಲಾ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ಪಟ್ಟಿ ಮಾಡಲಾಗಿದೆ; ಪ್ರಸ್ತುತ ವಾರ್ಡ್ ಗಡಿ ನಿರ್ಧಾರ ಮತ್ತು ಇಲಾಖೆಗಳ ಪಟ್ಟಿಗೆ ನೇರ ಪರಿಶೀಲನೆ ಅಗತ್ಯ.",
  "Documents numbered wards and associated locality references in municipal works records; locality labels are not official ward names.":
    "ನಗರಸಭೆಯ ಕಾಮಗಾರಿ ದಾಖಲೆಗಳಲ್ಲಿರುವ ಸಂಖ್ಯೆಯ ವಾರ್ಡ್‌ಗಳು ಮತ್ತು ಸಂಬಂಧಿತ ಸ್ಥಳ ಉಲ್ಲೇಖಗಳನ್ನು ದಾಖಲಿಸುತ್ತದೆ; ಸ್ಥಳದ ಹೆಸರುಗಳು ಅಧಿಕೃತ ವಾರ್ಡ್ ಹೆಸರುಗಳಲ್ಲ.",
  "Historically documents 23 numbered wards for Mudbidri Town Municipal Council; current delimitation status requires official confirmation.":
    "ಮೂಡುಬಿದಿರೆ ನಗರಸಭೆಯ 23 ಸಂಖ್ಯೆಯ ವಾರ್ಡ್‌ಗಳನ್ನು ಐತಿಹಾಸಿಕವಾಗಿ ದಾಖಲಿಸುತ್ತದೆ; ಪ್ರಸ್ತುತ ಗಡಿ ನಿರ್ಧಾರದ ಸ್ಥಿತಿಗೆ ಅಧಿಕೃತ ದೃಢೀಕರಣ ಅಗತ್ಯ.",
  "Authenticated account": "ದೃಢೀಕರಿಸಿದ ಖಾತೆ",
  "Account required": "ಖಾತೆ ಅಗತ್ಯ",
  "Sign in as a citizen to file complaints. Complaint records are demonstration data.":
    "ದೂರು ಸಲ್ಲಿಸಲು ನಾಗರಿಕರಾಗಿ ಲಾಗಿನ್ ಮಾಡಿ. ದೂರು ದಾಖಲೆಗಳು ಪ್ರದರ್ಶನದ ಮಾಹಿತಿಯಾಗಿವೆ.",
  "Complaint records are demonstration data.": "ದೂರು ದಾಖಲೆಗಳು ಪ್ರದರ್ಶನದ ಮಾಹಿತಿಯಾಗಿವೆ.",
  "Sign out": "ಲಾಗ್‌ಔಟ್",
  "Preview of": "ಪೂರ್ವವೀಕ್ಷಣೆ:",
  "Upload site photographs (optional)": "ಸ್ಥಳದ ಫೋಟೋಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ (ಐಚ್ಛಿಕ)",
  "JPG, PNG, or WebP up to 5 MB each (maximum 3 photos). Previews remain in this page until submission.":
    "ಪ್ರತಿ ಚಿತ್ರ ಗರಿಷ್ಠ 5 MB; JPG, PNG ಅಥವಾ WebP. ಗರಿಷ್ಠ 3 ಫೋಟೋಗಳು. ಸಲ್ಲಿಸುವವರೆಗೆ ಪೂರ್ವವೀಕ್ಷಣೆ ಈ ಪುಟದಲ್ಲೇ ಇರುತ್ತದೆ.",
  "One or more image previews could not be loaded.": "ಒಂದು ಅಥವಾ ಹೆಚ್ಚಿನ ಚಿತ್ರಗಳ ಪೂರ್ವವೀಕ್ಷಣೆಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
  "Use your registered email and password.": "ನೋಂದಾಯಿತ ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ.",
  "Loading your complaints…": "ನಿಮ್ಮ ದೂರುಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…",
  "Karnataka, India": "ಕರ್ನಾಟಕ, ಭಾರತ",
  "button in the top banner to reload complaints stored by the CivicProof backend.":
    "ಬಟನ್ ಬಳಸಿ CivicProof ಬ್ಯಾಕೆಂಡ್‌ನಲ್ಲಿ ಉಳಿಸಿದ ದೂರುಗಳನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ.",
  "Routes to": "ಸೇವಾ ತಂಡ:",
  "Service Category": "ಸೇವಾ ವರ್ಗ",
  "Officer-assessed category": "ಅಧಿಕಾರಿ ಮೌಲ್ಯಮಾಪನ ಮಾಡಿದ ವರ್ಗ",
  "Assigned Functional Service Group": "ನಿಯೋಜಿಸಿದ ಕಾರ್ಯಾತ್ಮಕ ಸೇವಾ ತಂಡ",
  "Evidence uploaded with the original citizen complaint.": "ಮೂಲ ನಾಗರಿಕ ದೂರಿನೊಂದಿಗೆ ಸಾಕ್ಷ್ಯ ಅಪ್‌ಲೋಡ್ ಮಾಡಲಾಗಿದೆ.",
  "Chronological record of actions across Citizen and Municipal Officer steps.":
    "ನಾಗರಿಕರು ಮತ್ತು ನಗರಸಭೆ ಅಧಿಕಾರಿಗಳ ಕ್ರಮಗಳ ಕಾಲಾನುಕ್ರಮ ದಾಖಲೆ.",
  "Coordinates:": "ನಿರ್ದೇಶಾಂಕಗಳು:",
  "No map coordinates were pinned for this complaint.": "ಈ ದೂರಿಗೆ ನಕ್ಷೆಯ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಪಿನ್ ಮಾಡಿಲ್ಲ.",
  "Reported location": "ವರದಿ ಮಾಡಿದ ಸ್ಥಳ",
  "Reported address": "ವರದಿ ಮಾಡಿದ ವಿಳಾಸ",
  "Detected address": "ಪತ್ತೆಯಾದ ವಿಳಾಸ",
  "Open directions": "ಮಾರ್ಗಸೂಚಿ ತೆರೆಯಿರಿ",
  "View in Maps": "ನಕ್ಷೆಯಲ್ಲಿ ನೋಡಿ",
  "View in OpenStreetMap": "OpenStreetMap ನಲ್ಲಿ ನೋಡಿ",
  "No street address or landmark was recorded for this complaint.":
    "ಈ ದೂರಿಗೆ ರಸ್ತೆ ವಿಳಾಸ ಅಥವಾ ಗುರುತು ದಾಖಲಾಗಿಲ್ಲ.",
  "Use My Current Location": "ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳವನ್ನು ಬಳಸಿ",
  "Advisory simulation; it is not an official decision.": "ಸಲಹಾ ಮಾದರಿ ಮಾತ್ರ; ಇದು ಅಧಿಕೃತ ನಿರ್ಧಾರವಲ್ಲ.",
  "Suggested category": "ಸೂಚಿಸಿದ ವರ್ಗ",
  "Suggested severity": "ಸೂಚಿಸಿದ ತೀವ್ರತೆ",
  "Category heuristic score": "ವರ್ಗದ ಅಂದಾಜು ಅಂಕ",
  "Unavailable": "ಲಭ್ಯವಿಲ್ಲ",
  "Severity heuristic score": "ತೀವ್ರತೆಯ ಅಂದಾಜು ಅಂಕ",
  "Alternative category to verify": "ಪರಿಶೀಲಿಸಬೇಕಾದ ಪರ್ಯಾಯ ವರ್ಗ",
  "Suggested functional service group": "ಸೂಚಿಸಿದ ಕಾರ್ಯಾತ್ಮಕ ಸೇವಾ ತಂಡ",
  "Why these suggestions?": "ಈ ಸಲಹೆಗಳಿಗೆ ಕಾರಣವೇನು?",
  "Scores are uncalibrated rule indicators, not probabilities or verified facts.":
    "ಅಂಕಗಳು ಹೊಂದಾಣಿಕೆ ಮಾಡದ ನಿಯಮ ಸೂಚಕಗಳು; ಸಂಭವನೀಯತೆ ಅಥವಾ ಪರಿಶೀಲಿತ ಸಂಗತಿಗಳಲ್ಲ.",
  "Key information captured": "ಪತ್ತೆಹಚ್ಚಿದ ಪ್ರಮುಖ ಮಾಹಿತಿ",
  "No analysis details are available.": "ವಿಶ್ಲೇಷಣೆಯ ವಿವರಗಳು ಲಭ್ಯವಿಲ್ಲ.",
  "Clarifying details that could help": "ಸಹಾಯವಾಗಬಹುದಾದ ಸ್ಪಷ್ಟೀಕರಣದ ವಿವರಗಳು",
  "No additional information gaps were identified by the demo rules.":
    "ಪ್ರದರ್ಶನ ನಿಯಮಗಳು ಹೆಚ್ಚುವರಿ ಮಾಹಿತಿ ಕೊರತೆಯನ್ನು ಗುರುತಿಸಿಲ್ಲ.",
  "Urgency indicators checked": "ಪರಿಶೀಲಿಸಿದ ತುರ್ತು ಸೂಚಕಗಳು",
  "People affected mentioned in the report:": "ವರದಿಯಲ್ಲಿ ಉಲ್ಲೇಖಿಸಿದ ಪರಿಣಾಮಕ್ಕೊಳಗಾದ ಜನರು:",
  "independently verified.": "ಸ್ವತಂತ್ರವಾಗಿ ಪರಿಶೀಲಿಸಿಲ್ಲ.",
  "Possible related complaints": "ಸಂಬಂಧಿತವಾಗಿರಬಹುದಾದ ದೂರುಗಳು",
  "heuristic similarity": "ಅಂದಾಜು ಹೋಲಿಕೆ",
  "Similarity is not proof of a duplicate; reports are never merged automatically.":
    "ಹೋಲಿಕೆಯು ನಕಲು ಎಂಬುದಕ್ಕೆ ಪುರಾವೆಯಲ್ಲ; ವರದಿಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ವಿಲೀನಗೊಳಿಸುವುದಿಲ್ಲ.",
  "Uncertainties": "ಅನಿಶ್ಚಿತತೆಗಳು",
  "What an officer should verify": "ಅಧಿಕಾರಿ ಪರಿಶೀಲಿಸಬೇಕಾದ ವಿಷಯಗಳು",
  "Rule-based demo only. Scores are heuristic and uncalibrated; no trained model or provider was used.":
    "ನಿಯಮಾಧಾರಿತ ಪ್ರದರ್ಶನ ಮಾತ್ರ. ಅಂಕಗಳು ಅಂದಾಜು ಮತ್ತು ಹೊಂದಾಣಿಕೆ ಮಾಡದವು; ತರಬೇತುಗೊಂಡ ಮಾದರಿ ಅಥವಾ ಬಾಹ್ಯ ಸೇವೆ ಬಳಸಿಲ್ಲ.",
  "Analysis recorded:": "ವಿಶ್ಲೇಷಣೆ ದಾಖಲಿಸಿದ ಸಮಯ:",
  "Analysis is pending. Your complaint remains available for tracking while it is pending.":
    "ವಿಶ್ಲೇಷಣೆ ಬಾಕಿಯಿದೆ. ಈ ಅವಧಿಯಲ್ಲಿಯೂ ನಿಮ್ಮ ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ನೋಡಬಹುದು.",
  "General demo guidance, not official municipal instructions.":
    "ಸಾಮಾನ್ಯ ಪ್ರದರ್ಶನ ಮಾರ್ಗದರ್ಶನ; ಅಧಿಕೃತ ನಗರಸಭೆ ಸೂಚನೆಗಳಲ್ಲ.",
  "No officer remarks have been recorded for this complaint.":
    "ಈ ದೂರಿಗೆ ಅಧಿಕಾರಿ ಟಿಪ್ಪಣಿಗಳನ್ನು ದಾಖಲಿಸಿಲ್ಲ.",
  "Evidence history is retained when a complaint is reopened and resolved again.":
    "ದೂರನ್ನು ಮರುತೆರೆದು ಮತ್ತೆ ಪರಿಹರಿಸಿದರೂ ಸಾಕ್ಷ್ಯದ ಇತಿಹಾಸ ಉಳಿಯುತ್ತದೆ.",
  "No officer resolution evidence has been submitted for this complaint yet.":
    "ಈ ದೂರಿಗೆ ಅಧಿಕಾರಿ ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯವನ್ನು ಇನ್ನೂ ಸಲ್ಲಿಸಿಲ್ಲ.",
  "Before: citizen evidence": "ಮೊದಲು: ನಾಗರಿಕರ ಸಾಕ್ಷ್ಯ",
  "Recorded with complaint": "ದೂರಿನೊಂದಿಗೆ ದಾಖಲಿಸಲಾಗಿದೆ",
  "No original photograph was supplied with this synthetic complaint.":
    "ಈ ಕೃತಕ ದೂರಿನೊಂದಿಗೆ ಮೂಲ ಛಾಯಾಚಿತ್ರವನ್ನು ಒದಗಿಸಿಲ್ಲ.",
  "After: officer resolution evidence": "ನಂತರ: ಅಧಿಕಾರಿ ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯ",
  "No resolution image was included in this synthetic seed record.":
    "ಈ ಕೃತಕ ಆರಂಭಿಕ ದಾಖಲೆಯಲ್ಲಿ ಪರಿಹಾರದ ಚಿತ್ರವಿಲ್ಲ.",
  "Reported location label": "ವರದಿ ಮಾಡಿದ ಸ್ಥಳದ ಹೆಸರು",
  "Resolution location label": "ಪರಿಹಾರದ ಸ್ಥಳದ ಹೆಸರು",
  "Not supplied; requires human verification": "ಒದಗಿಸಿಲ್ಲ; ಮಾನವ ಪರಿಶೀಲನೆ ಅಗತ್ಯ",
  "Resolution pin:": "ಪರಿಹಾರದ ನಕ್ಷೆ ಪಿನ್:",
  "Human review requested": "ಮಾನವ ಪರಿಶೀಲನೆ ಕೋರಲಾಗಿದೆ",
  "Earlier resolution submissions": "ಹಿಂದಿನ ಪರಿಹಾರ ಸಲ್ಲಿಕೆಗಳು",
  "Citizen response:": "ನಾಗರಿಕರ ಪ್ರತಿಕ್ರಿಯೆ:",
  "Evidence action history": "ಸಾಕ್ಷ್ಯದ ಕ್ರಮಗಳ ಇತಿಹಾಸ",
  "Photograph attached to the citizen dispute": "ನಾಗರಿಕರ ವಿವಾದಕ್ಕೆ ಸೇರಿಸಿದ ಛಾಯಾಚಿತ್ರ",
  "No resolution action history is available for this legacy record.":
    "ಈ ಹಿಂದಿನ ದಾಖಲೆಗೆ ಪರಿಹಾರದ ಕ್ರಮಗಳ ಇತಿಹಾಸ ಲಭ್ಯವಿಲ್ಲ.",
  "Evidence checks are deterministic completeness checks. They do not prove the work was completed; uploaded photos may be analyzed by the connected AI vision provider.":
    "ಸಾಕ್ಷ್ಯ ಪರಿಶೀಲನೆಗಳು ನಿಗದಿತ ಪೂರ್ಣತೆ ಪರಿಶೀಲನೆಗಳಾಗಿವೆ. ಕೆಲಸ ಪೂರ್ಣಗೊಂಡಿದೆ ಎಂಬುದನ್ನು ಅವು ಸಾಬೀತುಪಡಿಸುವುದಿಲ್ಲ; ಅಪ್‌ಲೂಡ್ ಮಾಡಿದ ಚಿತ್ರಗಳನ್ನು ಸಂಪರ್ಕಿತವಾದ AI ದೃಷ್ಯ ಪೂರೈಕೆದಾರರ ಮೂಲಕ ವಿಶ್ಲೇಷಿಸಬಹುದು.",
  "If requesting reopening, explain what remains unresolved (at least 8 characters)":
    "ಮರುತೆರೆಯಲು ಕೇಳುತ್ತಿದ್ದರೆ, ಇನ್ನೂ ಪರಿಹಾರವಾಗದಿರುವುದನ್ನು ವಿವರಿಸಿ (ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳು)",
  "The photo is stored as supporting dispute evidence; when connected, it may be analyzed by the AI vision provider.":
    "ಫೋಟೋವನ್ನು ವಿವಾದಕ್ಕೆ ಸಂಬಂಧಿಸಿದ ಹೆಚ್ಚುವರಿ ಸಾಕ್ಷ್ಯವಾಗಿ ಉಳಿಸಲಾಗುತ್ತದೆ; ಸಂಪರ್ಕಿತವಾದಾಗ ಅದನ್ನು AI ದೃಷ್ಯ ಪೂರೈಕೆದಾರರ ಮೂಲಕ ವಿಶ್ಲೇಷಿಸಬಹುದು.",
  "Every ward identifier, historical locality reference, and planning area note below is sourced explicitly and tagged with its current verification status. Historical references are never presented as verified official ward names or boundaries.":
    "ಕೆಳಗಿನ ಪ್ರತಿಯೊಂದು ವಾರ್ಡ್ ಗುರುತು, ಐತಿಹಾಸಿಕ ಸ್ಥಳ ಉಲ್ಲೇಖ ಮತ್ತು ಯೋಜನಾ ಪ್ರದೇಶದ ಟಿಪ್ಪಣಿಗೆ ಸ್ಪಷ್ಟ ಮೂಲ ಮತ್ತು ಪ್ರಸ್ತುತ ಪರಿಶೀಲನಾ ಸ್ಥಿತಿ ನೀಡಲಾಗಿದೆ. ಐತಿಹಾಸಿಕ ಉಲ್ಲೇಖಗಳನ್ನು ಪರಿಶೀಲಿತ ಅಧಿಕೃತ ವಾರ್ಡ್ ಹೆಸರು ಅಥವಾ ಗಡಿಯೆಂದು ತೋರಿಸುವುದಿಲ್ಲ.",
  "Advisory severity suggestion": "ಸಲಹೆಯ ತೀವ್ರತೆ",
  "Category heuristic score:": "ವರ್ಗದ ಅಂದಾಜು ಅಂಕ:",
  "Severity heuristic score:": "ತೀವ್ರತೆಯ ಅಂದಾಜು ಅಂಕ:",
  "Alternative category to verify:": "ಪರಿಶೀಲಿಸಬೇಕಾದ ಪರ್ಯಾಯ ವರ್ಗ:",
  "These scores are uncalibrated rule indicators, not probabilities or verified facts.":
    "ಈ ಅಂಕಗಳು ಹೊಂದಾಣಿಕೆ ಮಾಡದ ನಿಯಮ ಸೂಚಕಗಳು; ಸಂಭವನೀಯತೆ ಅಥವಾ ಪರಿಶೀಲಿತ ಸಂಗತಿಗಳಲ್ಲ.",
  "Possible related reports — verify manually; no complaints are merged.":
    "ಸಂಬಂಧಿತವಾಗಿರಬಹುದಾದ ವರದಿಗಳು — ಕೈಯಾರೆ ಪರಿಶೀಲಿಸಿ; ದೂರುಗಳನ್ನು ವಿಲೀನಗೊಳಿಸುವುದಿಲ್ಲ.",
  "Clarification questions": "ಸ್ಪಷ್ಟೀಕರಣದ ಪ್ರಶ್ನೆಗಳು",
  "Human review decision": "ಮಾನವ ಪರಿಶೀಲನೆಯ ನಿರ್ಧಾರ",
  "Officer-assessed severity": "ಅಧಿಕಾರಿ ಮೌಲ್ಯಮಾಪನ ಮಾಡಿದ ತೀವ್ರತೆ",
  "Officer review note": "ಅಧಿಕಾರಿಯ ಪರಿಶೀಲನಾ ಟಿಪ್ಪಣಿ",
  "Human-reviewed category:": "ಮಾನವ ಪರಿಶೀಲನೆ ಮಾಡಿದ ವರ್ಗ:",
  "Enter a valid latitude and longitude, or clear both fields.":
    "ಮಾನ್ಯ ಅಕ್ಷಾಂಶ ಮತ್ತು ರೇಖಾಂಶ ನಮೂದಿಸಿ ಅಥವಾ ಎರಡೂ ಕ್ಷೇತ್ರಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ.",
  "Upload one resolution photo before submitting.": "ಸಲ್ಲಿಸುವ ಮೊದಲು ಒಂದು ಪರಿಹಾರ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.",
  "Describe the completed work in at least 10 characters.":
    "ಪೂರ್ಣಗೊಳಿಸಿದ ಕೆಲಸವನ್ನು ಕನಿಷ್ಠ 10 ಅಕ್ಷರಗಳಲ್ಲಿ ವಿವರಿಸಿ.",
  "Resolution evidence:": "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯ:",
  "Resolution submitted. It is awaiting citizen verification.":
    "ಪರಿಹಾರವನ್ನು ಸಲ್ಲಿಸಲಾಗಿದೆ. ನಾಗರಿಕರ ಪರಿಶೀಲನೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ.",
  "Resolution submitted with a human-review warning; the citizen can inspect the evidence.":
    "ಮಾನವ ಪರಿಶೀಲನೆಯ ಎಚ್ಚರಿಕೆಯೊಂದಿಗೆ ಪರಿಹಾರ ಸಲ್ಲಿಸಲಾಗಿದೆ; ನಾಗರಿಕರು ಸಾಕ್ಷ್ಯವನ್ನು ಪರಿಶೀಲಿಸಬಹುದು.",
  "Resolution evidence could not be submitted.": "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯವನ್ನು ಸಲ್ಲಿಸಲಾಗಲಿಲ್ಲ.",
  "A photo, work summary, and location details are saved in MongoDB as resolution evidence.":
    "ಫೋಟೋ, ಕೆಲಸದ ಸಾರಾಂಶ ಮತ್ತು ಸ್ಥಳದ ವಿವರಗಳನ್ನು MongoDBಯಲ್ಲಿ ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯವಾಗಿ ಉಳಿಸಲಾಗುತ್ತದೆ.",
  "One JPG, PNG, or WebP up to 5 MB. No automated image-content analysis is performed.":
    "ಗರಿಷ್ಠ 5 MB ಗಾತ್ರದ ಒಂದು JPG, PNG ಅಥವಾ WebP ಚಿತ್ರ. ಚಿತ್ರದ ಒಳವಿಷಯವನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ವಿಶ್ಲೇಷಿಸುವುದಿಲ್ಲ.",
  "Work completed": "ಪೂರ್ಣಗೊಳಿಸಿದ ಕೆಲಸ",
  "Resolution location label (optional)": "ಪರಿಹಾರದ ಸ್ಥಳದ ಹೆಸರು (ಐಚ್ಛಿಕ)",
  "Resolution location pin (optional)": "ಪರಿಹಾರದ ಸ್ಥಳದ ನಕ್ಷೆ ಪಿನ್ (ಐಚ್ಛಿಕ)",
  "Select the site if known. No ward boundaries are drawn, and a pin does not verify municipal jurisdiction.":
    "ತಿಳಿದಿದ್ದರೆ ಸ್ಥಳ ಆಯ್ಕೆಮಾಡಿ. ವಾರ್ಡ್ ಗಡಿಗಳನ್ನು ಚಿತ್ರಿಸಿಲ್ಲ; ನಕ್ಷೆ ಪಿನ್ ನಗರಸಭೆಯ ವ್ಯಾಪ್ತಿಯನ್ನು ದೃಢಪಡಿಸುವುದಿಲ್ಲ.",
  "Clear resolution pin": "ಪರಿಹಾರದ ನಕ್ಷೆ ಪಿನ್ ತೆರವುಗೊಳಿಸಿ",
  "Officer update saved to the CivicProof backend.": "ಅಧಿಕಾರಿ ನವೀಕರಣವನ್ನು CivicProof ಬ್ಯಾಕೆಂಡ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ.",
  "The officer update failed.": "ಅಧಿಕಾರಿ ನವೀಕರಣ ವಿಫಲವಾಗಿದೆ.",
  "Open citizen tracking": "ನಾಗರಿಕರ ಟ್ರ್ಯಾಕಿಂಗ್ ತೆರೆಯಿರಿ",
  " exceeded at last update": " ಕೊನೆಯ ನವೀಕರಣದ ವೇಳೆಗೆ ಮೀರಿದೆ",
  "SLA values are configurable demonstration targets, not official service guarantees.":
    "SLA ಮೌಲ್ಯಗಳು ಸಂರಚಿಸಬಹುದಾದ ಪ್ರದರ್ಶನ ಗುರಿಗಳು; ಅಧಿಕೃತ ಸೇವಾ ಭರವಸೆಗಳಲ್ಲ.",
  "Do not assign this case to the TMC until jurisdiction is verified.":
    "ವ್ಯಾಪ್ತಿ ಪರಿಶೀಲಿಸುವವರೆಗೆ ಈ ಪ್ರಕರಣವನ್ನು ನಗರಸಭೆಗೆ ನಿಯೋಜಿಸಬೇಡಿ.",
  "Separate from citizen-reported severity and advisory analysis.":
    "ನಾಗರಿಕರು ವರದಿ ಮಾಡಿದ ತೀವ್ರತೆ ಮತ್ತು ಸಲಹಾ ವಿಶ್ಲೇಷಣೆಯಿಂದ ಪ್ರತ್ಯೇಕವಾಗಿದೆ.",
  "Workflow status": "ಕಾರ್ಯವಿಧಾನದ ಸ್ಥಿತಿ",
  "Assignment is locked until jurisdiction is verified.":
    "ವ್ಯಾಪ್ತಿ ಪರಿಶೀಲಿಸುವವರೆಗೆ ನಿಯೋಜನೆ ಲಾಕ್ ಆಗಿರುತ್ತದೆ.",
  "Functional service group": "ಕಾರ್ಯಾತ್ಮಕ ಸೇವಾ ತಂಡ",
  "Officer-assessed category (optional)": "ಅಧಿಕಾರಿ ಮೌಲ್ಯಮಾಪನ ಮಾಡಿದ ವರ್ಗ (ಐಚ್ಛಿಕ)",
  "Update note (optional)": "ನವೀಕರಣ ಟಿಪ್ಪಣಿ (ಐಚ್ಛಿಕ)",
  "The citizen tracking page contains the evidence comparison and response actions.":
    "ನಾಗರಿಕರ ಟ್ರ್ಯಾಕಿಂಗ್ ಪುಟದಲ್ಲಿ ಸಾಕ್ಷ್ಯ ಹೋಲಿಕೆ ಮತ್ತು ಪ್ರತಿಕ್ರಿಯೆ ಕ್ರಮಗಳಿವೆ.",
  "View resolution tracking": "ಪರಿಹಾರದ ಸ್ಥಿತಿಯನ್ನು ನೋಡಿ",
  "Municipal Officer Workbench": "ನಗರಸಭೆ ಅಧಿಕಾರಿ ಕಾರ್ಯಕ್ಷೇತ್ರ",
  "Triage demo complaints, review advisory analysis with human judgment, record an operational priority, and submit evidence. Role switching is only a UI preview, not access control.":
    "ಪ್ರದರ್ಶನ ದೂರುಗಳನ್ನು ಪ್ರಾಥಮಿಕವಾಗಿ ಪರಿಶೀಲಿಸಿ, ಸಲಹಾ ವಿಶ್ಲೇಷಣೆಯನ್ನು ಮಾನವ ನಿರ್ಧಾರದಿಂದ ಪರಿಶೀಲಿಸಿ, ಕಾರ್ಯಾಚರಣಾ ಆದ್ಯತೆ ದಾಖಲಿಸಿ ಮತ್ತು ಸಾಕ್ಷ್ಯ ಸಲ್ಲಿಸಿ. ಪಾತ್ರ ಬದಲಾವಣೆ ಪರದೆಯ ಪೂರ್ವವೀಕ್ಷಣೆ ಮಾತ್ರ; ಪ್ರವೇಶ ನಿಯಂತ್ರಣವಲ್ಲ.",
  "Reports loaded from backend": "ಬ್ಯಾಕೆಂಡ್‌ನಿಂದ ಲೋಡ್ ಮಾಡಿದ ವರದಿಗಳು",
  "Unassigned active reports": "ನಿಯೋಜಿಸದ ಸಕ್ರಿಯ ವರದಿಗಳು",
  "Pending human analysis reviews": "ಮಾನವ ವಿಶ್ಲೇಷಣಾ ಪರಿಶೀಲನೆ ಬಾಕಿಯಿದೆ",
  "Search and filter the current synthetic records.": "ಪ್ರಸ್ತುತ ಕೃತಕ ದಾಖಲೆಗಳನ್ನು ಹುಡುಕಿ ಮತ್ತು ಫಿಲ್ಟರ್ ಮಾಡಿ.",
  "Search the officer complaint queue": "ಅಧಿಕಾರಿಯ ದೂರುಗಳ ಪಟ್ಟಿಯಲ್ಲಿ ಹುಡುಕಿ",
  "Category": "ವರ್ಗ",
  "Status": "ಸ್ಥಿತಿ",
  "Historical ward identifier": "ಐತಿಹಾಸಿಕ ವಾರ್ಡ್ ಗುರುತು",
  "Historical locality": "ಐತಿಹಾಸಿಕ ಸ್ಥಳ",
  "Loading the complaint queue…": "ದೂರುಗಳ ಪಟ್ಟಿಯನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…",
  "Synthetic complaints will appear here after submission to the CivicProof backend.":
    "CivicProof ಬ್ಯಾಕೆಂಡ್‌ಗೆ ಸಲ್ಲಿಸಿದ ನಂತರ ಕೃತಕ ದೂರುಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.",
  "Adjust or clear the filters to see matching complaints.":
    "ಹೊಂದುವ ದೂರುಗಳನ್ನು ನೋಡಲು ಫಿಲ್ಟರ್‌ಗಳನ್ನು ಬದಲಾಯಿಸಿ ಅಥವಾ ತೆರವುಗೊಳಿಸಿ.",
  "Updated": "ನವೀಕರಿಸಲಾಗಿದೆ",
  "Choose a report from the queue to review its details and update the demo workflow.":
    "ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಪ್ರದರ್ಶನ ಕಾರ್ಯವಿಧಾನವನ್ನು ನವೀಕರಿಸಲು ಪಟ್ಟಿಯಿಂದ ವರದಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
  "Loading complaint location map...": "ದೂರು ಸ್ಥಳದ ನಕ್ಷೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
  "CivicPulse — Public Accountability & Analytics": "ಸಿವಿಕ್‌ಪಲ್ಸ್ — ಸಾರ್ವಜನಿಕ ಹೊಣೆಗಾರಿಕೆ ಮತ್ತು ವಿಶ್ಲೇಷಣೆ",
  "Charts, locality counts, and proximity clusters use records loaded from the CivicProof backend. Clusters apply a simple distance rule to report-supplied coordinates; they are not official hotspots. No ward boundaries, hotspot polygons, or jurisdiction claims are inferred.":
    "ಚಾರ್ಟ್‌ಗಳು, ಸ್ಥಳವಾರು ಎಣಿಕೆಗಳು ಮತ್ತು ಸಮೀಪದ ಗುಂಪುಗಳು CivicProof ಬ್ಯಾಕೆಂಡ್‌ನ ದಾಖಲೆಗಳನ್ನು ಬಳಸುತ್ತವೆ. ಗುಂಪುಗಳು ವರದಿಯಲ್ಲಿ ಒದಗಿಸಿದ ನಿರ್ದೇಶಾಂಕಗಳಿಗೆ ಸರಳ ದೂರ ನಿಯಮವನ್ನು ಅನ್ವಯಿಸುತ್ತವೆ; ಅವು ಅಧಿಕೃತ ಸಮಸ್ಯಾ ಕೇಂದ್ರಗಳಲ್ಲ. ವಾರ್ಡ್ ಗಡಿಗಳು, ಸಮಸ್ಯಾ ಕೇಂದ್ರಗಳ ಬಹುಭುಜಗಳು ಅಥವಾ ವ್ಯಾಪ್ತಿಯ ಹೇಳಿಕೆಗಳನ್ನು ಊಹಿಸುವುದಿಲ್ಲ.",
  "CivicPulse could not load backend records:": "CivicPulse ಬ್ಯಾಕೆಂಡ್ ದಾಖಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ:",
  "Loading complaint and location analytics…": "ದೂರು ಮತ್ತು ಸ್ಥಳ ವಿಶ್ಲೇಷಣೆಯನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…",
  "Submit a demo complaint or restore the initial synthetic records to populate CivicPulse.":
    "CivicPulse ಮಾಹಿತಿಗಾಗಿ ಪ್ರದರ್ಶನ ದೂರು ಸಲ್ಲಿಸಿ ಅಥವಾ ಆರಂಭಿಕ ಕೃತಕ ದಾಖಲೆಗಳನ್ನು ಮರುಸ್ಥಾಪಿಸಿ.",
  "Filters update all summaries, charts, the location list, and map markers.":
    "ಫಿಲ್ಟರ್‌ಗಳು ಎಲ್ಲಾ ಸಾರಾಂಶಗಳು, ಚಾರ್ಟ್‌ಗಳು, ಸ್ಥಳಗಳ ಪಟ್ಟಿ ಮತ್ತು ನಕ್ಷೆಯ ಗುರುತುಗಳನ್ನು ನವೀಕರಿಸುತ್ತವೆ.",
  "Service category": "ಸೇವಾ ವರ್ಗ",
  "No ward assigned": "ವಾರ್ಡ್ ನಿಯೋಜಿಸಿಲ್ಲ",
  "Supplied locality / settlement": "ಒದಗಿಸಿದ ಸ್ಥಳ / ವಸತಿ",
  "Supplied statuses only; no boundary test is performed.":
    "ಒದಗಿಸಿದ ಸ್ಥಿತಿಗಳನ್ನು ಮಾತ್ರ ಬಳಸಲಾಗಿದೆ; ಗಡಿ ಪರಿಶೀಲನೆ ಮಾಡುವುದಿಲ್ಲ.",
  "Missing coordinates exclude a report from clustering, not from locality totals. Historical TMC references are not current boundary verification.":
    "ನಿರ್ದೇಶಾಂಕಗಳಿಲ್ಲದ ವರದಿಯನ್ನು ಗುಂಪು ರಚನೆಯಿಂದ ಮಾತ್ರ ಹೊರಗಿಡಲಾಗುತ್ತದೆ; ಸ್ಥಳವಾರು ಎಣಿಕೆಯಿಂದಲ್ಲ. ಐತಿಹಾಸಿಕ ನಗರಸಭೆ ಉಲ್ಲೇಖಗಳು ಪ್ರಸ್ತುತ ಗಡಿ ಪರಿಶೀಲನೆಯಲ್ಲ.",
  "Missing or invalid coordinates": "ನಿರ್ದೇಶಾಂಕಗಳು ಇಲ್ಲ ಅಥವಾ ಅಮಾನ್ಯ",
  "No usable supplied coordinate; excluded from the map and spatial clusters.":
    "ಬಳಸಬಹುದಾದ ನಿರ್ದೇಶಾಂಕ ಒದಗಿಸಿಲ್ಲ; ನಕ್ಷೆ ಮತ್ತು ಸ್ಥಳೀಯ ಗುಂಪುಗಳಿಂದ ಹೊರಗಿಡಲಾಗಿದೆ.",
  "All filtered records have valid supplied coordinate pairs.":
    "ಎಲ್ಲ ಫಿಲ್ಟರ್ ಮಾಡಿದ ದಾಖಲೆಗಳಲ್ಲಿ ಮಾನ್ಯ ನಿರ್ದೇಶಾಂಕ ಜೋಡಿಗಳಿವೆ.",
  "Jurisdiction status warnings": "ವ್ಯಾಪ್ತಿಯ ಸ್ಥಿತಿಯ ಎಚ್ಚರಿಕೆಗಳು",
  "Change or clear the selected category, status, priority, or ward filters.":
    "ಆಯ್ದ ವರ್ಗ, ಸ್ಥಿತಿ, ಆದ್ಯತೆ ಅಥವಾ ವಾರ್ಡ್ ಫಿಲ್ಟರ್‌ಗಳನ್ನು ಬದಲಾಯಿಸಿ ಅಥವಾ ತೆರವುಗೊಳಿಸಿ.",
  "Reported category and active cases from current records.":
    "ಪ್ರಸ್ತುತ ದಾಖಲೆಗಳ ವರದಿ ಮಾಡಿದ ವರ್ಗ ಮತ್ತು ಸಕ್ರಿಯ ಪ್ರಕರಣಗಳು.",

  "View category chart data": "ವರ್ಗದ ಚಾರ್ಟ್ ಮಾಹಿತಿಯನ್ನು ನೋಡಿ",
  "Operational complaint status; resolution verification is tracked separately.":
    "ದೂರಿನ ಕಾರ್ಯಾಚರಣಾ ಸ್ಥಿತಿ; ಪರಿಹಾರದ ಪರಿಶೀಲನೆಯನ್ನು ಪ್ರತ್ಯೇಕವಾಗಿ ಅನುಸರಿಸಲಾಗುತ್ತದೆ.",
  "View status chart data": "ಸ್ಥಿತಿಯ ಚಾರ್ಟ್ ಮಾಹಿತಿಯನ್ನು ನೋಡಿ",
  "No status data is available for this filter.": "ಈ ಫಿಲ್ಟರ್‌ಗೆ ಸ್ಥಿತಿಯ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.",
  "Independent from citizen-reported severity and advisory AI severity.":
    "ನಾಗರಿಕರು ವರದಿ ಮಾಡಿದ ತೀವ್ರತೆ ಮತ್ತು AI ಸಲಹಾ ತೀವ್ರತೆಯಿಂದ ಪ್ರತ್ಯೇಕವಾಗಿದೆ.",
  "View priority chart data": "ಆದ್ಯತೆಯ ಚಾರ್ಟ್ ಮಾಹಿತಿಯನ್ನು ನೋಡಿ",
  "Reconstructed from status timeline events on the recorded dates; not a forecast.":
    "ದಾಖಲಿಸಿದ ದಿನಾಂಕಗಳ ಸ್ಥಿತಿ ಕಾಲರೇಖೆಯ ಘಟನೆಗಳಿಂದ ಮರುರಚಿಸಲಾಗಿದೆ; ಇದು ಮುನ್ಸೂಚನೆಯಲ್ಲ.",
  "View active-trend chart data": "ಸಕ್ರಿಯ ಪ್ರವೃತ್ತಿಯ ಚಾರ್ಟ್ ಮಾಹಿತಿಯನ್ನು ನೋಡಿ",
  "No timeline events are available.": "ಕಾಲರೇಖೆಯ ಘಟನೆಗಳು ಲಭ್ಯವಿಲ್ಲ.",
  "Reports matching filters": "ಫಿಲ್ಟರ್‌ಗಳಿಗೆ ಹೊಂದುವ ವರದಿಗಳು",
  "Active / unresolved": "ಸಕ್ರಿಯ / ಪರಿಹಾರವಾಗದವು",
  "Awaiting citizen response": "ನಾಗರಿಕರ ಪ್ರತಿಕ್ರಿಯೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ",
  "Valid supplied coordinates": "ಒದಗಿಸಿದ ಮಾನ್ಯ ನಿರ್ದೇಶಾಂಕಗಳು",
  "Missing / invalid coordinates": "ಕಾಣೆಯಾದ / ಅಮಾನ್ಯ ನಿರ್ದೇಶಾಂಕಗಳು",
  "Locality / settlement supplied": "ಒದಗಿಸಿದ ಸ್ಥಳ / ವಸತಿ",
  "Landmark / address supplied": "ಒದಗಿಸಿದ ಗುರುತು / ವಿಳಾಸ",
  "Jurisdiction cautions": "ವ್ಯಾಪ್ತಿಯ ಎಚ್ಚರಿಕೆಗಳು",
  "Pins use complaint-supplied coordinates. Cluster halos group records within the stated distance; they are not hotspot polygons or jurisdiction boundaries.":
    "ಪಿನ್‌ಗಳು ದೂರಿನಲ್ಲಿ ಒದಗಿಸಿದ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಬಳಸುತ್ತವೆ. ಗುಂಪಿನ ವಲಯಗಳು ಸೂಚಿಸಿದ ದೂರದೊಳಗಿನ ದಾಖಲೆಗಳನ್ನು ಗುಂಪುಮಾಡುತ್ತವೆ; ಅವು ಸಮಸ್ಯಾ ಕೇಂದ್ರಗಳ ಬಹುಭುಜಗಳು ಅಥವಾ ವ್ಯಾಪ್ತಿಯ ಗಡಿಗಳಲ್ಲ.",
  "No matching complaints have supplied map coordinates. Locality summaries remain available below.":
    "ಹೊಂದುವ ದೂರುಗಳು ನಕ್ಷೆಯ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಒದಗಿಸಿಲ್ಲ. ಸ್ಥಳದ ಸಾರಾಂಶಗಳು ಕೆಳಗೆ ಲಭ್ಯವಿವೆ.",
  "Grouped only by supplied historical reference, LPA settlement identifier, or reported locality text; not a boundary map.":
    "ಒದಗಿಸಿದ ಐತಿಹಾಸಿಕ ಉಲ್ಲೇಖ, LPA ವಸತಿ ಗುರುತು ಅಥವಾ ವರದಿ ಮಾಡಿದ ಸ್ಥಳದ ಪಠ್ಯದ ಆಧಾರದಲ್ಲಿ ಮಾತ್ರ ಗುಂಪುಮಾಡಲಾಗಿದೆ; ಇದು ಗಡಿ ನಕ್ಷೆಯಲ್ಲ.",
  "active": "ಸಕ್ರಿಯ",
  "with coordinates": "ನಿರ್ದೇಶಾಂಕಗಳೊಂದಿಗೆ",
  "No locality information is available.": "ಸ್ಥಳದ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ.",
  "View locality summary data": "ಸ್ಥಳದ ಸಾರಾಂಶ ಮಾಹಿತಿಯನ್ನು ನೋಡಿ",
  ". Current delimitation and boundary polygons remain marked":
    ". ಪ್ರಸ್ತುತ ವಾರ್ಡ್ ಮರುವಿಂಗಡಣೆ ಮತ್ತು ಗಡಿ ನಕ್ಷೆಗಳನ್ನು ಹೀಗೆ ಗುರುತಿಸಲಾಗಿದೆ",
  ", and more—kept distinct from official ward names. Wards without supplied locality data show numbered identifiers only.":
    ", ಮತ್ತು ಇನ್ನಷ್ಟು — ಅಧಿಕೃತ ವಾರ್ಡ್ ಹೆಸರುಗಳಿಂದ ಪ್ರತ್ಯೇಕವಾಗಿವೆ. ಸ್ಥಳದ ಮಾಹಿತಿ ಇಲ್ಲದ ವಾರ್ಡ್‌ಗಳಿಗೆ ಸಂಖ್ಯೆ ಮಾತ್ರ ತೋರಿಸಲಾಗುತ್ತದೆ.",
  "Peripheral settlements in the wider planning area (":
    "ವಿಸ್ತೃತ ಯೋಜನಾ ಪ್ರದೇಶದ ಹೊರವಲಯದ ವಸತಿಗಳು (",
  "a single, evidence-backed record from initial grievance submission through field action and citizen verification—without closed-door status updates.":
    "ದೂರು ಸಲ್ಲಿಸಿದಾಗಿನಿಂದ ಸ್ಥಳ ಪರಿಶೀಲನೆ ಮತ್ತು ನಾಗರಿಕ ದೃಢೀಕರಣದವರೆಗೆ ಸಾಕ್ಷ್ಯಾಧಾರಿತ ಒಂದೇ ದಾಖಲೆ; ಮುಚ್ಚಿದ ಸ್ಥಿತಿ ನವೀಕರಣಗಳಿಲ್ಲ.",
  "Taluk": "ತಾಲೂಕು",
  "District": "ಜಿಲ್ಲೆ",
  "systems": "ವ್ಯವಸ್ಥೆಗಳು",
  "Potential proximity cluster": "ಸಂಭಾವ್ಯ ಸಮೀಪದ ಗುಂಪು",
  "at the same supplied point": "ಒಂದೇ ಒದಗಿಸಿದ ಸ್ಥಳದಲ್ಲಿ",
  "This marker uses the coordinate supplied with the complaint; it does not verify the address or jurisdiction.":
    "ಈ ಗುರುತು ದೂರಿನೊಂದಿಗೆ ಒದಗಿಸಿದ ನಿರ್ದೇಶಾಂಕವನ್ನು ಬಳಸುತ್ತದೆ; ವಿಳಾಸ ಅಥವಾ ವ್ಯಾಪ್ತಿಯನ್ನು ಪರಿಶೀಲಿಸುವುದಿಲ್ಲ.",
  "CivicPulse map showing supplied complaint coordinates and proximity clusters without jurisdiction boundaries":
    "ವ್ಯಾಪ್ತಿಯ ಗಡಿಗಳಿಲ್ಲದೆ ಒದಗಿಸಿದ ದೂರು ನಿರ್ದೇಶಾಂಕಗಳು ಮತ್ತು ಸಮೀಪದ ಗುಂಪುಗಳನ್ನು ತೋರಿಸುವ CivicPulse ನಕ್ಷೆ",
  "Inspect municipal data": "ಮಹಾನಗರ ಪಾಲಿಕೆ ಮಾಹಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ",
  "Foundation shell ready": "ಅಡಿಪಾಯದ ವಿನ್ಯಾಸ ಸಿದ್ಧವಾಗಿದೆ",
  "This route is wired to the responsive CivicProof AI layout shell, municipal configuration layer, and isolated demonstration store. Full interactive workflows are scheduled for upcoming phases:":
    "ಈ ಪುಟವು CivicProof AI ಪ್ರತಿಕ್ರಿಯಾಶೀಲ ವಿನ್ಯಾಸ, ಮಹಾನಗರ ಪಾಲಿಕೆ ಸಂರಚನೆ ಮತ್ತು ಪ್ರತ್ಯೇಕ ಪ್ರದರ್ಶನ ಮಾಹಿತಿಗೆ ಸಂಪರ್ಕಗೊಂಡಿದೆ. ಪೂರ್ಣ ಸಂವಾದಾತ್ಮಕ ಕಾರ್ಯವಿಧಾನಗಳನ್ನು ಮುಂದಿನ ಹಂತಗಳಲ್ಲಿ ಸೇರಿಸಲಾಗುತ್ತದೆ:",
  "We could not verify your account right now. Please try again when the service is available.":
    "ಈಗ ನಿಮ್ಮ ಖಾತೆಯನ್ನು ಪರಿಶೀಲಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಸೇವೆ ಲಭ್ಯವಾದಾಗ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "Return to sign in": "ಲಾಗಿನ್‌ಗೆ ಹಿಂತಿರುಗಿ",
  "reports": "ವರದಿಗಳು",
  "this was not independently verified.": "ಇದನ್ನು ಸ್ವತಂತ್ರವಾಗಿ ಪರಿಶೀಲಿಸಿಲ್ಲ.",
  "India's Civic Grievance & Accountability Platform": "ಭಾರತದ ನಾಗರಿಕ ದೂರು ಮತ್ತು ಹೊಣೆಗಾರಿಕೆ ವೇದಿಕೆ",
  "Municipal": "ಮಹಾನಗರ ಪಾಲಿಕೆ",
  "Dakshina Kannada": "ದಕ್ಷಿಣ ಕನ್ನಡ",
  "Karnataka": "ಕರ್ನಾಟಕ",
  "India": "ಭಾರತ",
  "Potential public-safety risk": "ಸಂಭಾವ್ಯ ಸಾರ್ವಜನಿಕ ಸುರಕ್ಷತಾ ಅಪಾಯ",
  "Potential number or vulnerability of people affected":
    "ಪರಿಣಾಮಕ್ಕೊಳಗಾಗಬಹುದಾದ ಜನರ ಸಂಖ್ಯೆ ಅಥವಾ ದುರ್ಬಲತೆ",
  "Infrastructure damage": "ಮೂಲಸೌಕರ್ಯ ಹಾನಿ",
  "Service disruption": "ಸೇವಾ ವ್ಯತ್ಯಯ",
  "Potential environmental or sanitation risk": "ಸಂಭಾವ್ಯ ಪರಿಸರ ಅಥವಾ ನೈರ್ಮಲ್ಯ ಅಪಾಯ",
  "Explicit time-sensitive wording": "ಸಮಯದ ತುರ್ತನ್ನು ಸೂಚಿಸುವ ಸ್ಪಷ್ಟ ಪದಗಳು",
  "Potential indicator mentioned": "ಸಂಭಾವ್ಯ ಸೂಚನೆ ಉಲ್ಲೇಖಿಸಲಾಗಿದೆ",
  "Not identified in supplied text": "ಒದಗಿಸಿದ ಪಠ್ಯದಲ್ಲಿ ಕಂಡುಬಂದಿಲ್ಲ",
  "Public safety risk": "ಸಾರ್ವಜನಿಕ ಸುರಕ್ಷತಾ ಅಪಾಯ",
  "People potentially affected": "ಪರಿಣಾಮಕ್ಕೊಳಗಾಗಬಹುದಾದ ಜನರು",
  "Complaint received": "ದೂರು ಸ್ವೀಕರಿಸಲಾಗಿದೆ",
  "Complaint status updated": "ದೂರಿನ ಸ್ಥಿತಿ ನವೀಕರಿಸಲಾಗಿದೆ",
  "Pending municipal triage assignment": "ನಗರಸಭೆಯ ಪ್ರಾಥಮಿಕ ಪರಿಶೀಲನಾ ನಿಯೋಜನೆ ಬಾಕಿಯಿದೆ",
  "Uncategorized": "ವರ್ಗೀಕರಿಸಿಲ್ಲ",
  "Locality not supplied": "ಸ್ಥಳವನ್ನು ಒದಗಿಸಿಲ್ಲ",
  "Source": "ಮೂಲ",
  "Active": "ಸಕ್ರಿಯ",
  "With coordinates": "ನಿರ್ದೇಶಾಂಕಗಳೊಂದಿಗೆ",
  "Jurisdiction caution": "ವ್ಯಾಪ್ತಿಯ ಎಚ್ಚರಿಕೆ",
  "View mapped complaint records": "ನಕ್ಷೆಯಲ್ಲಿ ಗುರುತಿಸಿದ ದೂರು ದಾಖಲೆಗಳನ್ನು ನೋಡಿ",
  "Reference": "ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ",
  "Timeline date": "ಕಾಲರೇಖೆಯ ದಿನಾಂಕ",
  "Reported locality": "ವರದಿ ಮಾಡಿದ ಸ್ಥಳ",
  "Officer priority": "ಅಧಿಕಾರಿಯ ಆದ್ಯತೆ",
  "Configurable demonstration target": "ಸಂರಚಿಸಬಹುದಾದ ಪ್ರದರ್ಶನ ಗುರಿ",
  "report": "ವರದಿ",
  "CivicProof AI — India's Civic Grievance & Accountability Platform":
    "CivicProof AI — ಭಾರತದ ನಾಗರಿಕ ದೂರು ಮತ್ತು ಹೊಣೆಗಾರಿಕೆ ವೇದಿಕೆ",
  "An account with this email already exists.": "ಈ ಇಮೇಲ್ ವಿಳಾಸದಿಂದ ಖಾತೆ ಈಗಾಗಲೇ ಇದೆ.",
  "Analysis was not found.": "ವಿಶ್ಲೇಷಣೆ ಕಂಡುಬಂದಿಲ್ಲ.",
  "Assign a service group before moving the complaint to Assigned.":
    "ದೂರನ್ನು ನಿಯೋಜಿಸಲಾಗಿದೆ ಸ್ಥಿತಿಗೆ ಬದಲಾಯಿಸುವ ಮೊದಲು ಸೇವಾ ತಂಡವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
  "Citizen response is only available while the complaint is resolved.":
    "ದೂರು ಪರಿಹರಿಸಿದ ಸ್ಥಿತಿಯಲ್ಲಿರುವಾಗ ಮಾತ್ರ ನಾಗರಿಕರು ಪ್ರತಿಕ್ರಿಯಿಸಬಹುದು.",
  "Complaint status changed while resolution evidence was being submitted. Review the saved evidence before retrying.":
    "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯ ಸಲ್ಲಿಸುವಾಗ ದೂರಿನ ಸ್ಥಿತಿ ಬದಲಾಗಿದೆ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುವ ಮೊದಲು ಉಳಿಸಿದ ಸಾಕ್ಷ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ.",
  "Complaint was not found.": "ದೂರು ಕಂಡುಬಂದಿಲ್ಲ.",
  "Email or password is incorrect.": "ಇಮೇಲ್ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ತಪ್ಪಾಗಿದೆ.",
  "Evidence must reference an upload from this API.": "ಸಾಕ್ಷ್ಯವು ಈ APIಗೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಚಿತ್ರವನ್ನು ಉಲ್ಲೇಖಿಸಬೇಕು.",
  "Evidence must reference an uploaded image.": "ಸಾಕ್ಷ್ಯವು ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಚಿತ್ರವನ್ನು ಉಲ್ಲೇಖಿಸಬೇಕು.",
  "Image was not found.": "ಚಿತ್ರ ಕಂಡುಬಂದಿಲ್ಲ.",
  "Jurisdiction must be verified before assigning this complaint.":
    "ಈ ದೂರನ್ನು ನಿಯೋಜಿಸುವ ಮೊದಲು ವ್ಯಾಪ್ತಿಯನ್ನು ಪರಿಶೀಲಿಸಬೇಕು.",
  "Move the complaint to In Progress before submitting resolution evidence.":
    "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯ ಸಲ್ಲಿಸುವ ಮೊದಲು ದೂರಿನ ಸ್ಥಿತಿಯನ್ನು ಪ್ರಗತಿಯಲ್ಲಿದೆ ಎಂದು ಬದಲಾಯಿಸಿ.",
  "Only citizen accounts can submit complaints.": "ನಾಗರಿಕರ ಖಾತೆಯಿಂದ ಮಾತ್ರ ದೂರು ಸಲ್ಲಿಸಬಹುದು.",
  "Only citizens can respond to resolution evidence.": "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯಕ್ಕೆ ನಾಗರಿಕರು ಮಾತ್ರ ಪ್ರತಿಕ್ರಿಯಿಸಬಹುದು.",
  "Only officers can submit resolution evidence.": "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯವನ್ನು ಅಧಿಕಾರಿಗಳು ಮಾತ್ರ ಸಲ್ಲಿಸಬಹುದು.",
  "Origin is not allowed.": "ಈ ಮೂಲ ವಿಳಾಸಕ್ಕೆ ಅನುಮತಿಯಿಲ್ಲ.",
  "Remark is required.": "ಟಿಪ್ಪಣಿ ಅಗತ್ಯವಿದೆ.",
  "Request capacity is temporarily limited.": "ವಿನಂತಿಗಳ ಸಾಮರ್ಥ್ಯವನ್ನು ತಾತ್ಕಾಲಿಕವಾಗಿ ಮಿತಿಗೊಳಿಸಲಾಗಿದೆ.",
  "Request origin is not allowed.": "ಈ ವಿನಂತಿಯ ಮೂಲ ವಿಳಾಸಕ್ಕೆ ಅನುಮತಿಯಿಲ್ಲ.",
  "Request validation failed.": "ವಿನಂತಿಯ ಪರಿಶೀಲನೆ ವಿಫಲವಾಗಿದೆ.",
  "Resolution was submitted concurrently. Refresh the complaint before continuing.":
    "ಪರಿಹಾರವನ್ನು ಏಕಕಾಲದಲ್ಲಿ ಸಲ್ಲಿಸಲಾಗಿದೆ. ಮುಂದುವರಿಯುವ ಮೊದಲು ದೂರನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ.",
  "Resolution evidence changed while this submission was being saved. Refresh and try again.":
    "ಈ ಸಲ್ಲಿಕೆಯನ್ನು ಉಳಿಸುವಾಗ ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯ ಬದಲಾಗಿದೆ. ಮರುಲೋಡ್ ಮಾಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "Resolution evidence exists but the complaint does not reference it.":
    "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯವಿದೆ, ಆದರೆ ದೂರಿನಲ್ಲಿ ಅದರ ಉಲ್ಲೇಖವಿಲ್ಲ.",
  "Resolution evidence is required before resolving a complaint.":
    "ದೂರನ್ನು ಪರಿಹರಿಸುವ ಮೊದಲು ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯ ಅಗತ್ಯ.",
  "Resolution evidence must be uploaded by the authenticated officer.":
    "ದೃಢೀಕರಿಸಿದ ಅಧಿಕಾರಿಯೇ ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಬೇಕು.",
  "Resolution evidence was not found.": "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯ ಕಂಡುಬಂದಿಲ್ಲ.",
  "Select a supported service category.": "ಬೆಂಬಲಿತ ಸೇವಾ ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
  "Sign in to continue.": "ಮುಂದುವರಿಯಲು ಲಾಗಿನ್ ಮಾಡಿ.",
  "Sign in to respond to resolution evidence.": "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯಕ್ಕೆ ಪ್ರತಿಕ್ರಿಯಿಸಲು ಲಾಗಿನ್ ಮಾಡಿ.",
  "Sign in to submit a complaint.": "ದೂರು ಸಲ್ಲಿಸಲು ಲಾಗಿನ್ ಮಾಡಿ.",
  "Sign in to submit resolution evidence.": "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯ ಸಲ್ಲಿಸಲು ಲಾಗಿನ್ ಮಾಡಿ.",
  "Supporting evidence must be uploaded by the authenticated citizen.":
    "ದೃಢೀಕರಿಸಿದ ನಾಗರಿಕರೇ ಹೆಚ್ಚುವರಿ ಸಾಕ್ಷ್ಯವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಬೇಕು.",
  "The citizen response was recorded, but the complaint status changed concurrently. An operator must reconcile the status.":
    "ನಾಗರಿಕರ ಪ್ರತಿಕ್ರಿಯೆ ದಾಖಲಾಗಿದೆ, ಆದರೆ ಅದೇ ಸಮಯದಲ್ಲಿ ದೂರಿನ ಸ್ಥಿತಿ ಬದಲಾಗಿದೆ. ನಿರ್ವಾಹಕರು ಸ್ಥಿತಿಯನ್ನು ಸರಿಹೊಂದಿಸಬೇಕು.",
  "The complaint references missing or mismatched resolution evidence.":
    "ದೂರು ಕಾಣೆಯಾದ ಅಥವಾ ಹೊಂದಿಕೆಯಾಗದ ಪರಿಹಾರ ಸಾಕ್ಷ್ಯವನ್ನು ಉಲ್ಲೇಖಿಸುತ್ತದೆ.",
  "The current resolution must be disputed or reopened before another submission.":
    "ಮತ್ತೊಂದು ಸಲ್ಲಿಕೆಗೆ ಮೊದಲು ಪ್ರಸ್ತುತ ಪರಿಹಾರವನ್ನು ಪ್ರಶ್ನಿಸಬೇಕು ಅಥವಾ ದೂರನ್ನು ಮರುತೆರೆಯಬೇಕು.",
  "The database is temporarily unavailable.": "ಡೇಟಾಬೇಸ್ ತಾತ್ಕಾಲಿಕವಾಗಿ ಲಭ್ಯವಿಲ್ಲ.",
  "A resolution was submitted concurrently. Refresh the complaint before continuing.":
    "ಪರಿಹಾರವನ್ನು ಏಕಕಾಲದಲ್ಲಿ ಸಲ್ಲಿಸಲಾಗಿದೆ. ಮುಂದುವರಿಯುವ ಮೊದಲು ದೂರನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ.",
  "The CivicProof API returned an invalid response.": "CivicProof API ಅಮಾನ್ಯ ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಿದೆ.",
  "The requested resolution is not the complaint's current evidence record.":
    "ಕೋರಿದ ಪರಿಹಾರವು ದೂರಿನ ಪ್ರಸ್ತುತ ಸಾಕ್ಷ್ಯ ದಾಖಲೆಯಲ್ಲ.",
  "This resolution has already received a citizen response.":
    "ಈ ಪರಿಹಾರಕ್ಕೆ ನಾಗರಿಕರು ಈಗಾಗಲೇ ಪ್ರತಿಕ್ರಿಯಿಸಿದ್ದಾರೆ.",
  "Too many requests. Try again later.": "ಹೆಚ್ಚು ವಿನಂತಿಗಳಾಗಿವೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  "You do not have permission to perform this action.": "ಈ ಕ್ರಮ ಕೈಗೊಳ್ಳಲು ನಿಮಗೆ ಅನುಮತಿಯಿಲ್ಲ.",
  "Your session expired. Please sign in again.": "ನಿಮ್ಮ ಅಧಿವೇಶನದ ಅವಧಿ ಮುಗಿದಿದೆ. ಮತ್ತೆ ಲಾಗಿನ್ ಮಾಡಿ.",
  "endDate must be a valid date.": "ಅಂತಿಮ ದಿನಾಂಕ ಮಾನ್ಯ ದಿನಾಂಕವಾಗಿರಬೇಕು.",
  "startDate must be a valid date.": "ಆರಂಭದ ದಿನಾಂಕ ಮಾನ್ಯ ದಿನಾಂಕವಾಗಿರಬೇಕು.",
  "Complaint submitted.": "ದೂರು ಸಲ್ಲಿಸಲಾಗಿದೆ.",
  "The supplied record labels this as a wider Local Planning Area settlement outside the verified TMC boundary. Coordinates were not used to determine jurisdiction.":
    "ಒದಗಿಸಿದ ದಾಖಲೆಯು ಇದನ್ನು ಪರಿಶೀಲಿತ ನಗರಸಭೆ ಗಡಿಯ ಹೊರಗಿನ ವಿಸ್ತೃತ ಸ್ಥಳೀಯ ಯೋಜನಾ ಪ್ರದೇಶದ ವಸತಿ ಎಂದು ಗುರುತಿಸಿದೆ. ವ್ಯಾಪ್ತಿಯನ್ನು ನಿರ್ಧರಿಸಲು ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಬಳಸಿಲ್ಲ.",
  "Historical municipal reference only; current TMC and ward boundaries are not verified.":
    "ಐತಿಹಾಸಿಕ ನಗರಸಭೆ ಉಲ್ಲೇಖ ಮಾತ್ರ; ಪ್ರಸ್ತುತ ನಗರಸಭೆ ಮತ್ತು ವಾರ್ಡ್ ಗಡಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿಲ್ಲ.",
  "Municipal jurisdiction requires verification; no boundary or locality was inferred from coordinates.":
    "ನಗರಸಭೆಯ ವ್ಯಾಪ್ತಿಯನ್ನು ಪರಿಶೀಲಿಸಬೇಕು; ನಿರ್ದೇಶಾಂಕಗಳಿಂದ ಗಡಿ ಅಥವಾ ಸ್ಥಳವನ್ನು ಊಹಿಸಿಲ್ಲ.",
  "Rule-based analysis failed; manual officer review is required.":
    "ನಿಯಮಾಧಾರಿತ ವಿಶ್ಲೇಷಣೆ ವಿಫಲವಾಗಿದೆ; ಅಧಿಕಾರಿಯ ಕೈಯಾರೆ ಪರಿಶೀಲನೆ ಅಗತ್ಯ.",
  "Rule-based advisory analysis was generated and saved. Complaint text, metadata, and any AI-analyzed image contents are included.":
    "ನಿಯಮಾಧಾರಿತ ಸಲಹಾ ವಿಶ್ಲೇಷಣೆಯನ್ನು ರಚಿಸಿ ಉಳಿಸಲಾಗಿದೆ. ದೂರು ಪಠ್ಯ ಮತ್ತು ಮೆಟಾಡೇಟಾವನ್ನು ಮಾತ್ರ ಬಳಸಲಾಗಿದೆ; ಚಿತ್ರದ ಒಳವಿಷಯವನ್ನು ವಿಶ್ಲೇಷಿಸಿಲ್ಲ.",
  "Advisory rule-based demo analysis completed.": "ನಿಯಮಾಧಾರಿತ ಪ್ರದರ್ಶನ ಸಲಹಾ ವಿಶ್ಲೇಷಣೆ ಪೂರ್ಣಗೊಂಡಿದೆ.",
  "Resolution evidence submitted; awaiting citizen verification.":
    "ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯ ಸಲ್ಲಿಸಲಾಗಿದೆ; ನಾಗರಿಕರ ಪರಿಶೀಲನೆಗಾಗಿ ಕಾಯುತ್ತಿದೆ.",
  "Officer submitted a new resolution evidence version.":
    "ಅಧಿಕಾರಿ ಹೊಸ ಆವೃತ್ತಿಯ ಪರಿಹಾರ ಸಾಕ್ಷ್ಯವನ್ನು ಸಲ್ಲಿಸಿದ್ದಾರೆ.",
  "Officer submitted the initial resolution evidence.":
    "ಅಧಿಕಾರಿ ಆರಂಭಿಕ ಪರಿಹಾರ ಸಾಕ್ಷ್ಯವನ್ನು ಸಲ್ಲಿಸಿದ್ದಾರೆ.",
  "Citizen confirmed the submitted resolution.": "ನಾಗರಿಕರು ಸಲ್ಲಿಸಿದ ಪರಿಹಾರವನ್ನು ದೃಢಪಡಿಸಿದ್ದಾರೆ.",
  "Verify the location's jurisdiction before assuming it is within the municipal boundary; the wider Local Planning Area is distinct.":
    "ಮಹಾನಗರ ಪಾಲಿಕೆ ವ್ಯಾಪ್ತಿಯೆಂದು ಊಹಿಸುವ ಮೊದಲು ಸ್ಥಳದ ವ್ಯಾಪ್ತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ; ವಿಸ್ತೃತ ಸ್ಥಳೀಯ ಯೋಜನಾ ಪ್ರದೇಶವು ಪ್ರತ್ಯೇಕವಾಗಿದೆ.",
  "The complaint remains saved; review the details manually because no analysis suggestion is available.":
    "ದೂರು ಉಳಿಸಲಾಗಿದೆ; ವಿಶ್ಲೇಷಣೆಯ ಸಲಹೆ ಲಭ್ಯವಿಲ್ಲದ ಕಾರಣ ವಿವರಗಳನ್ನು ಕೈಯಾರೆ ಪರಿಶೀಲಿಸಿ.",
  "Consider adding any listed clarifying details to help municipal review.":
    "ನಗರಸಭೆಯ ಪರಿಶೀಲನೆಗೆ ಸಹಾಯವಾಗಲು ಪಟ್ಟಿ ಮಾಡಿದ ಸ್ಪಷ್ಟೀಕರಣದ ವಿವರಗಳನ್ನು ಸೇರಿಸಿ.",
  "Review the latest resolution evidence below. You can confirm it or request reopening with a short explanation.":
    "ಕೆಳಗಿನ ಇತ್ತೀಚಿನ ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ. ಅದನ್ನು ದೃಢಪಡಿಸಬಹುದು ಅಥವಾ ಸಂಕ್ಷಿಪ್ತ ಕಾರಣ ನೀಡಿ ಮರುತೆರೆಯಲು ಕೇಳಬಹುದು.",
  "Review the latest status and timeline for this complaint.":
    "ಈ ದೂರಿನ ಇತ್ತೀಚಿನ ಸ್ಥಿತಿ ಮತ್ತು ಕಾಲರೇಖೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.",
  "Follow the timeline for further status updates.": "ಮುಂದಿನ ಸ್ಥಿತಿ ನವೀಕರಣಗಳಿಗಾಗಿ ಕಾಲರೇಖೆಯನ್ನು ಅನುಸರಿಸಿ.",
  "Review the timeline for the latest officer update and any requested details.":
    "ಇತ್ತೀಚಿನ ಅಧಿಕಾರಿ ನವೀಕರಣ ಮತ್ತು ಕೇಳಿರುವ ವಿವರಗಳಿಗಾಗಿ ಕಾಲರೇಖೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.",
  "Check this tracking page for status and timeline updates.":
    "ಸ್ಥಿತಿ ಮತ್ತು ಕಾಲರೇಖೆಯ ನವೀಕರಣಗಳಿಗಾಗಿ ಈ ಟ್ರ್ಯಾಕಿಂಗ್ ಪುಟವನ್ನು ನೋಡಿ.",
  "A deterministic demo analysis is pending. When a local AI vision provider is connected, it analyzes uploaded photos automatically.":
    "ನಿಯಮಾಧಾರಿತ ಪ್ರದರ್ಶನ ವಿಶ್ಲೇಷಣೆ ಬಾಕಿಯಿದೆ. ನ locales AI ದೃಷ್ಯ ಪೂರೈಕೆದಾರರ ಸಂಪರ್ಕಿತವಾಗಿದ್ದರೆ, ಅದು ಅಪ್‌ಲೂಡ್ ಮಾಡcidos ಚಿತ್ರಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ವಿಶ್ಲೇಷಿಸುತ್ತದೆ.",
  "Deterministic rule-based demo analysis with optional AI vision analysis. When a local AI vision provider is connected, uploaded photos are analyzed to suggest category, urgency, and description. Scores are heuristic indicators—not probabilities or verified facts. All recommendations are advisory and require municipal officer review.":
    "ನಿಯಮಾಧಾರಿತ ಪ್ರದರ್ಶನ ವಿಶ್ಲೇಷಣೆ ಮತ್ತು Ohio AI ದೃಷ್ಯ ವಿಶ್ಲೇಷಣೆ. ನ locales AI ದೃಷ್ಯ ಪೂರೈಕೆದಾರರ ಸಂಪರ್ಕಿತವಾಗಿದ್ದರೆ, ಅಪ್‌ಲೂಡ್ ಮಾಡಿದ ಚಿತ್ರಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಿ ವರ್ಗ, ತುರ್ತು ಮಟ್ಟ ಮತ್ತು ವಿವರಣೆಯನ್ನು ಸೂಚಿಸುತ್ತದೆ. ಅಂಕಗಳು ಅಂದಾಜು, ಹೊಂದಾಣಿಕೆ ಮಾಡದ ಸೂಚಕಗಳು; ಸಂಭವನೀಯತೆ ಅಥವಾ ಪರಿಶೀಲಿತ ಸಂಗತಿಗಳಲ್ಲ. ಎಲ್ಲಾ ಸಲಹೆಗಳು ಮಾರ್ಗದರ್ಶನ ಮಾತ್ರ ಮತ್ತು ನಗರಸಭೆ ಅಧಿಕಾರಿಯ ಪರಿಶೀಲನೆ ಅಗತ್ಯ.",
  "Authenticated citizen": "ದೃಢೀಕರಿಸಿದ ನಾಗರಿಕ",
  "Verified municipal officer": "ಪರಿಶೀಲಿತ ನಗರಸಭೆ ಅಧಿಕಾರಿ",
  "Rule-based demo analysis": "ನಿಯಮಾಧಾರಿತ ಪ್ರದರ್ಶನ ವಿಶ್ಲೇಷಣೆ",
  "Unverified": "ಪರಿಶೀಲಿಸದ",
  "Scope": "ವ್ಯಾಪ್ತಿ",
  "Evidence Clarity": "ಸಾಕ್ಷ್ಯದ ಸ್ಪಷ್ಟತೆ",
  "No map coordinates were supplied for this resolution; a person must confirm that it matches the reported site.":
    "ಈ ಪರಿಹಾರಕ್ಕೆ ನಕ್ಷೆಯ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಒದಗಿಸಿಲ್ಲ; ವರದಿ ಮಾಡಿದ ಸ್ಥಳಕ್ಕೆ ಇದು ಹೊಂದಿಕೆಯಾಗುತ್ತದೆಯೇ ಎಂದು ವ್ಯಕ್ತಿಯೊಬ್ಬರು ದೃಢಪಡಿಸಬೇಕು.",
  "The complaint location needs jurisdiction verification before municipal responsibility is assumed.":
    "ನಗರಸಭೆಯ ಜವಾಬ್ದಾರಿಯನ್ನು ನಿರ್ಧರಿಸುವ ಮೊದಲು ದೂರಿನ ಸ್ಥಳದ ವ್ಯಾಪ್ತಿಯನ್ನು ಪರಿಶೀಲಿಸಬೇಕು.",
  "No original complaint photograph is available for side-by-side comparison. Uploaded photos may be analyzed by the connected AI vision provider.":
    "ಪಕ್ಕಪಕ್ಕದಲ್ಲಿ ಹೋಲಿಸಲು ಮೂಲ ದೂರಿನ ಛಾಯಾಚಿತ್ರ ಲಭ್ಯವಿಲ್ಲ. ಚಿತ್ರದ ಒಳವಿಷಯವನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ವಿಶ್ಲೇಷಿಸುವುದಿಲ್ಲ.",
  "At least one original photograph reference is unavailable on this server; review the retained reference before assessing the resolution.":
    "ಕನಿಷ್ಠ ಒಂದು ಮೂಲ ಛಾಯಾಚಿತ್ರದ ಉಲ್ಲೇಖ ಈ ಸರ್ವರ್‌ನಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ; ಪರಿಹಾರವನ್ನು ಮೌಲ್ಯಮಾಪನ ಮಾಡುವ ಮೊದಲು ಉಳಿಸಿದ ಉಲ್ಲೇಖವನ್ನು ಪರಿಶೀಲಿಸಿ.",
  "The reported and resolution location labels differ; confirm the relationship manually.":
    "ವರದಿ ಮಾಡಿದ ಸ್ಥಳದ ಹೆಸರು ಮತ್ತು ಪರಿಹಾರದ ಸ್ಥಳದ ಹೆಸರು ಭಿನ್ನವಾಗಿವೆ; ಅವುಗಳ ಸಂಬಂಧವನ್ನು ಕೈಯಾರೆ ದೃಢಪಡಿಸಿ.",
  "Citizen (verified account)": "ನಾಗರಿಕ (ಪರಿಶೀಲಿತ ಖಾತೆ)",
  "Municipal officer (verified account)": "ನಗರಸಭೆ ಅಧಿಕಾರಿ (ಪರಿಶೀಲಿತ ಖಾತೆ)",
  "Citizen (unverified demo actor)": "ನಾಗರಿಕ (ಪರಿಶೀಲಿಸದ ಪ್ರದರ್ಶನ ಬಳಕೆದಾರ)",
  "Municipal officer (unverified demo actor)": "ನಗರಸಭೆ ಅಧಿಕಾರಿ (ಪರಿಶೀಲಿಸದ ಪ್ರದರ್ಶನ ಬಳಕೆದಾರ)",
  "Citizen disputed the resolution:": "ನಾಗರಿಕರು ಪರಿಹಾರವನ್ನು ಪ್ರಶ್ನಿಸಿದ್ದಾರೆ:",
  "Reports": "ವರದಿಗಳು",
  "Affected people": "ಪರಿಣಾಮಕ್ಕೊಳಗಾದ ಜನರು",
};

function translateList(value: string): string {
  return value
    .split(", ")
    .map((item) => {
      const supportingTextMatch = item.match(/^supportingText\[(\d+)\]$/);
      if (supportingTextMatch) {
        return `ಹೆಚ್ಚುವರಿ ಪಠ್ಯ ${Number(supportingTextMatch[1]) + 1}`;
      }
      return KANNADA_COPY[item] ?? item;
    })
    .join(", ");
}

const DYNAMIC_TRANSLATIONS: ReadonlyArray<
  readonly [RegExp, (match: RegExpMatchArray) => string]
> = [
  [
    /^Unable to reach the CivicProof API at (.+)\. Start the backend and try again\.$/,
    (match) => `CivicProof API (${match[1]}) ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಬ್ಯಾಕೆಂಡ್ ಪ್ರಾರಂಭಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.`,
  ],
  [
    /^The CivicProof API returned HTTP (\d+)\.$/,
    (match) => `CivicProof API HTTP ${match[1]} ಪ್ರತಿಕ್ರಿಯೆ ನೀಡಿದೆ.`,
  ],
  [
    /^(Resolution photograph|Supporting photograph) does not reference an image currently stored by this API\.$/,
    (match) => `${match[1] === "Resolution photograph" ? "ಪರಿಹಾರದ ಛಾಯಾಚಿತ್ರ" : "ಹೆಚ್ಚುವರಿ ಛಾಯಾಚಿತ್ರ"} ಈ APIಯಲ್ಲಿ ಪ್ರಸ್ತುತ ಉಳಿಸಿರುವ ಚಿತ್ರವನ್ನು ಉಲ್ಲೇಖಿಸುವುದಿಲ್ಲ.`,
  ],
  [
    /^Your complaint is now (.+)\.$/,
    (match) => `ನಿಮ್ಮ ದೂರು ಈಗ ${KANNADA_COPY[match[1]] ?? match[1]} ಸ್ಥಿತಿಯಲ್ಲಿದೆ.`,
  ],
  [
    /^Citizen disputed the resolution: (.+)$/,
    (match) => `ನಾಗರಿಕರು ಪರಿಹಾರವನ್ನು ಪ್ರಶ್ನಿಸಿದ್ದಾರೆ: ${match[1]}`,
  ],
  [
    /^Analysis (.+)\.$/,
    (match) => {
      const titleCaseStatus = match[1].replace(/\b\w/g, (letter) =>
        letter.toUpperCase()
      );
      return `ವಿಶ್ಲೇಷಣೆ ${KANNADA_COPY[match[1]] ?? KANNADA_COPY[titleCaseStatus] ?? match[1]} ಸ್ಥಿತಿಯಲ್ಲಿದೆ.`;
    },
  ],
  [
    /^(Citizen|Municipal officer) \((verified account|unverified demo actor)\)$/,
    (match) => `${match[1] === "Citizen" ? "ನಾಗರಿಕ" : "ನಗರಸಭೆ ಅಧಿಕಾರಿ"} (${match[2] === "verified account" ? "ಪರಿಶೀಲಿತ ಖಾತೆ" : "ಪರಿಶೀಲಿಸದ ಪ್ರದರ್ಶನ ಬಳಕೆದಾರ"})`,
  ],
  [
    /^(.+) identity$/,
    (match) => `${KANNADA_COPY[match[1]] ?? match[1]} ಗುರುತು`,
  ],
  [
    /^STEP (\d+)$/,
    (match) => `ಹಂತ ${match[1]}`,
  ],
  [
    /^Keep synthetic demo reference (.+) for tracking\.$/,
    (match) => `ಸ್ಥಿತಿ ನೋಡಲು ಕೃತಕ ಪ್ರದರ್ಶನ ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ ${match[1]} ಉಳಿಸಿಕೊಳ್ಳಿ.`,
  ],
  [
    /^Pending actions: (\d+) complaints? awaiting resolution review$/,
    (match) => `ಬಾಕಿ ಕ್ರಮಗಳು: ${match[1]} ದೂರುಗಳು ಪರಿಹಾರ ಪರಿಶೀಲನೆಗಾಗಿ ಕಾಯುತ್ತಿವೆ`,
  ],
  [
    /^Target Window \((.+)\)$/,
    (match) => `ಗುರಿ ಅವಧಿ (${KANNADA_COPY[match[1]] ?? match[1]})`,
  ],
  [
    /^Submitted evidence photo (\d+)$/,
    (match) => `ಸಲ್ಲಿಸಿದ ಸಾಕ್ಷ್ಯದ ಫೋಟೋ ${match[1]}`,
  ],
  [
    /^Jurisdiction: (.+)$/,
    (match) => `ವ್ಯಾಪ್ತಿ: ${KANNADA_COPY[match[1]] ?? match[1]}`,
  ],
  [
    /^Human review: (.+)$/,
    (match) => `ಮಾನವ ಪರಿಶೀಲನೆ: ${KANNADA_COPY[match[1]] ?? match[1]}`,
  ],
  [
    /^Officer-assessed category: (.+)$/,
    (match) => `ಅಧಿಕಾರಿ ಮೌಲ್ಯಮಾಪನ ಮಾಡಿದ ವರ್ಗ: ${KANNADA_COPY[match[1]] ?? match[1]}`,
  ],
  [
    /^Officer-assessed severity: (.+)\. The original (?:advisory )?suggestion remains unchanged\.$/,
    (match) => `ಅಧಿಕಾರಿ ಮೌಲ್ಯಮಾಪನ ಮಾಡಿದ ತೀವ್ರತೆ: ${KANNADA_COPY[match[1]] ?? match[1]}. ಮೂಲ ಸಲಹೆಯನ್ನು ಬದಲಾಯಿಸದೆ ಉಳಿಸಲಾಗಿದೆ.`,
  ],
  [
    /^Citizen severity: (.+)$/,
    (match) => `ನಾಗರಿಕರು ವರದಿ ಮಾಡಿದ ತೀವ್ರತೆ: ${KANNADA_COPY[match[1]] ?? match[1]}`,
  ],
  [
    /^Reported category: (.+)$/,
    (match) => `ವರದಿ ಮಾಡಿದ ವರ್ಗ: ${KANNADA_COPY[match[1]] ?? match[1]}`,
  ],
  [
    /^Demo target: (\d+)h$/,
    (match) => `ಪ್ರದರ್ಶನ ಗುರಿ: ${match[1]} ಗಂಟೆ`,
  ],
  [
    /^(.+) \(current\)$/,
    (match) => `${KANNADA_COPY[match[1]] ?? match[1]} (ಪ್ರಸ್ತುತ)`,
  ],
  [
    /^(\d+) shown$/,
    (match) => `${match[1]} ತೋರಿಸಲಾಗಿದೆ`,
  ],
  [
    /^(\d+) synthetic reports? need jurisdiction verification\. The wider Local Planning Area is not assumed to be within the municipal boundary\.$/,
    (match) => `${match[1]} ಕೃತಕ ವರದಿಗಳಿಗೆ ವ್ಯಾಪ್ತಿ ಪರಿಶೀಲನೆ ಅಗತ್ಯ. ವಿಸ್ತೃತ ಸ್ಥಳೀಯ ಯೋಜನಾ ప్రాంతವನ್ನು ಮಹಾನಗರ ಪಾಲಿಕೆ ವ್ಯಾಪ್ತಿಯೆಂದು ಊಹಿಸುವುದಿಲ್ಲ.`,
  ],
  [
    /^And (\d+) more records without usable coordinates\.$/,
    (match) => `ಬಳಸಬಹುದಾದ ನಿರ್ದೇಶಾಂಕಗಳಿಲ್ಲದ ಇನ್ನೂ ${match[1]} ದಾಖಲೆಗಳು.`,
  ],
  [
    /^And (\d+) more records with jurisdiction cautions\.$/,
    (match) => `ವ್ಯಾಪ್ತಿಯ ಎಚ್ಚರಿಕೆಗಳಿರುವ ಇನ್ನೂ ${match[1]} ದಾಖಲೆಗಳು.`,
  ],
  [
    /^(\d+) potential hotspot groups?$/,
    (match) => `${match[1]} ಸಂಭಾವ್ಯ ಸಮಸ್ಯಾ ಗುಂಪುಗಳು`,
  ],
  [
    /^(\d+) of (\d+) filtered reports have valid coordinates\. A proximity cluster links reports within (\d+) m of one actual supplied coordinate; cluster symbols are visual counts, not measured land areas\. The map center is framing only; no ward polygons or TMC boundary are drawn\.$/,
    (match) => `ಫಿಲ್ಟರ್ ಮಾಡಿದ ${match[2]} ವರದಿಗಳಲ್ಲಿ ${match[1]}ಕ್ಕೆ ಮಾನ್ಯ ನಿರ್ದೇಶಾಂಕಗಳಿವೆ. ಸಮೀಪದ ಗುಂಪು ನಿಜವಾಗಿ ಒದಗಿಸಿದ ಒಂದು ನಿರ್ದೇಶಾಂಕದಿಂದ ${match[3]} ಮೀಟರ್ ಒಳಗಿನ ವರದಿಗಳನ್ನು ಸಂಪರ್ಕಿಸುತ್ತದೆ; ಗುಂಪಿನ ಗುರುತುಗಳು ದೃಶ್ಯ ಎಣಿಕೆಗಳು ಮಾತ್ರ, ಅಳೆಯಲಾದ ಭೂಪ್ರದೇಶಗಳಲ್ಲ. ನಕ್ಷೆಯ ಕೇಂದ್ರವು ದೃಶ್ಯವನ್ನು ಹೊಂದಿಸಲು ಮಾತ್ರ; ವಾರ್ಡ್ ಬಹುಭುಜಗಳು ಅಥವಾ ನಗರಸಭೆ ಗಡಿಯನ್ನು ಚಿತ್ರಿಸಿಲ್ಲ.`,
  ],
  [
    /^Configured for (.+)$/,
    (match) => `${KANNADA_COPY[match[1]] ?? match[1]}ಗಾಗಿ ಸಂರಚಿಸಲಾಗಿದೆ`,
  ],
  [
    /^Local context is driven by a centralized configuration layer for (.+) Taluk, (.+) District, (.+)\. Unverified boundaries and historical references are labeled explicitly\.$/,
    (match) => `${KANNADA_COPY[match[1]] ?? match[1]} ತಾಲೂಕು, ${KANNADA_COPY[match[2]] ?? match[2]} ಜಿಲ್ಲೆ ಮತ್ತು ${KANNADA_COPY[match[3]] ?? match[3]} ರಾಜ್ಯದ ಸ್ಥಳೀಯ ಮಾಹಿತಿಯನ್ನು ಕೇಂದ್ರೀಕೃತ ಸಂರಚನಾ ಪದರದಿಂದ ನಿರ್ವಹಿಸಲಾಗುತ್ತದೆ. ಪರಿಶೀಲಿಸದ ಗಡಿಗಳು ಮತ್ತು ಐತಿಹಾಸಿಕ ಉಲ್ಲೇಖಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಗುರುತಿಸಲಾಗಿದೆ.`,
  ],
  [
    /^(\d+) Numbered Wards$/,
    (match) => `${match[1]} ಸಂಖ್ಯೆಯ ವಾರ್ಡ್‌ಗಳು`,
  ],
  [
    /^(\d+) Historical Locality References$/,
    (match) => `${match[1]} ಐತಿಹಾಸಿಕ ಸ್ಥಳ ಉಲ್ಲೇಖಗಳು`,
  ],
  [
    /^Version (\d+)$/,
    (match) => `ಆವೃತ್ತಿ ${match[1]}`,
  ],
  [
    /^(\d+) additional reports in this group$/,
    (match) => `ಈ ಗುಂಪಿನಲ್ಲಿ ಇನ್ನೂ ${match[1]} ವರದಿಗಳು`,
  ],
  [
    /^Reports are grouped within (\d+) m of an actual supplied complaint coordinate\. The highlighted pin is a submitted location, not an inferred centroid or boundary\.$/,
    (match) => `ದೂರಿನಲ್ಲಿ ಒದಗಿಸಿದ ನಿಜವಾದ ನಿರ್ದೇಶಾಂಕದಿಂದ ${match[1]} ಮೀಟರ್ ಒಳಗಿನ ವರದಿಗಳನ್ನು ಗುಂಪುಮಾಡಲಾಗಿದೆ. ಗುರುತಿಸಿದ ಪಿನ್ ಸಲ್ಲಿಸಿದ ಸ್ಥಳವಾಗಿದೆ; ಊಹಿಸಿದ ಕೇಂದ್ರಬಿಂದು ಅಥವಾ ಗಡಿಯಲ್ಲ.`,
  ],
  [
    /^Notifications \((\d+) unread\)$/,
    (match) => `ಅಧಿಸೂಚನೆಗಳು (${match[1]} ಓದಿಲ್ಲ)`,
  ],
  [
    /^(\d+) photo(s?)$/,
    (match) => `${match[1]} ${Number(match[1]) === 1 ? "ಫೋಟೋ" : "ಫೋಟೋಗಳು"}`,
  ],
  [
    /^Your report (.+) has been submitted for review\.$/,
    (match) => `ನಿಮ್ಮ ವರದಿ ${match[1]} ಪರಿಶೀಲನೆಗೆ ಸಲ್ಲಿಸಲಾಗಿದೆ.`,
  ],
  [
    /^Status changed: (.+) → (.+)$/,
    (match) =>
      `ಸ್ಥಿತಿ ಬದಲಾಗಿದೆ: ${KANNADA_COPY[match[1]] ?? match[1]} → ${KANNADA_COPY[match[2]] ?? match[2]}`,
  ],
  [
    /^Complaint moved to (.+)\.$/,
    (match) => `ದೂರನ್ನು ${KANNADA_COPY[match[1]] ?? match[1]} ಸ್ಥಿತಿಗೆ ಬದಲಾಯಿಸಲಾಗಿದೆ.`,
  ],
  [
    /^Complaint updated to (.+)\.$/,
    (match) => `ದೂರನ್ನು ${KANNADA_COPY[match[1]] ?? match[1]} ಎಂದು ನವೀಕರಿಸಲಾಗಿದೆ.`,
  ],
  [
    /^Officer priority: (.+)$/,
    (match) => `ಅಧಿಕಾರಿಯ ಆದ್ಯತೆ: ${KANNADA_COPY[match[1]] ?? match[1]}`,
  ],
  [
    /^(.+) priority$/,
    (match) => `${KANNADA_COPY[match[1]] ?? match[1]} ಆದ್ಯತೆ`,
  ],
  [
    /^Suggested category: (.+)$/,
    (match) => `ಸೂಚಿಸಿದ ವರ್ಗ: ${KANNADA_COPY[match[1]] ?? match[1]}`,
  ],
  [
    /^Officer-reviewed category: (.+)$/,
    (match) => `ಅಧಿಕಾರಿ ಪರಿಶೀಲಿಸಿದ ವರ್ಗ: ${KANNADA_COPY[match[1]] ?? match[1]}`,
  ],
  [
    /^Suggested severity: (.+)$/,
    (match) => `ಸೂಚಿಸಿದ ತೀವ್ರತೆ: ${KANNADA_COPY[match[1]] ?? match[1]}`,
  ],
  [
    /^AI analysis: (.+)$/,
    (match) => `AI ವಿಶ್ಲೇಷಣೆ: ${KANNADA_COPY[match[1]] ?? match[1]}`,
  ],
  [
    /^(\d+)h \(demo target\)$/,
    (match) => `${match[1]} ಗಂಟೆ (ಪ್ರದರ್ಶನ ಗುರಿ)`,
  ],
  [
    /^(\d+)h \(~([\d.]+)d demo target\)$/,
    (match) => `${match[1]} ಗಂಟೆ (ಸುಮಾರು ${match[2]} ದಿನ; ಪ್ರದರ್ಶನ ಗುರಿ)`,
  ],
  [
    /^You can attach up to (\d+) photograph(s?) here\.$/,
    (match) => `ಇಲ್ಲಿ ಗರಿಷ್ಠ ${match[1]} ಛಾಯಾಚಿತ್ರಗಳನ್ನು ಸೇರಿಸಬಹುದು.`,
  ],
  [
    /^Only (\d+) additional photo(s?) could be added \(maximum (\d+)\)\.$/,
    (match) => `ಇನ್ನೂ ${match[1]} ಫೋಟೋಗಳನ್ನು ಮಾತ್ರ ಸೇರಿಸಬಹುದು (ಗರಿಷ್ಠ ${match[3]}).`,
  ],
  [
    /^Signed in as (Citizen|Officer)\. Complaint records are demonstration data\.$/,
    (match) =>
      `${match[1] === "Citizen" ? "ನಾಗರಿಕ" : "ಅಧಿಕಾರಿ"}ಯಾಗಿ ಲಾಗಿನ್ ಆಗಿದ್ದೀರಿ. ದೂರು ದಾಖಲೆಗಳು ಪ್ರದರ್ಶನದ ಮಾಹಿತಿಯಾಗಿವೆ.`,
  ],
  [
    /^Ward (\d+)$/,
    (match) => `ವಾರ್ಡ್ ${match[1]}`,
  ],
  [
    /^Ward (\d+) \(Numbered identifier only\)$/,
    (match) => `ವಾರ್ಡ್ ${match[1]} (ಸಂಖ್ಯೆಯ ಗುರುತು ಮಾತ್ರ)`,
  ],
  [
    /^Ward (\d+) \(boundary awaiting verification\)$/,
    (match) => `ವಾರ್ಡ್ ${match[1]} (ಗಡಿ ಪರಿಶೀಲನೆ ಬಾಕಿಯಿದೆ)`,
  ],
  [
    /^Ward (\d+) \(Historical reference\)$/,
    (match) => `ವಾರ್ಡ್ ${match[1]} (ಐತಿಹಾಸಿಕ ಉಲ್ಲೇಖ)`,
  ],
  [
    /^No historical locality reference supplied for Ward (\d+)$/,
    (match) => `ವಾರ್ಡ್ ${match[1]}ಕ್ಕೆ ಐತಿಹಾಸಿಕ ಸ್ಥಳ ಉಲ್ಲೇಖ ಒದಗಿಸಿಲ್ಲ`,
  ],
  [
    /^Municipal \(Location pending verification\)$/,
    () => "ಮಹಾನಗರ ಪಾಲಿಕೆ (ಸ್ಥಳ ಪರಿಶೀಲನೆ ಬಾಕಿಯಿದೆ)",
  ],
  [
    /^(.+) \(Local Planning Area\)$/,
    (match) => `${match[1]} (ಸ್ಥಳೀಯ ಯೋಜನಾ ಪ್ರದೇಶ)`,
  ],
  [
    /^(.+) \(Ward (\d+) — Historical reference\)$/,
    (match) => `${match[1]} (ವಾರ್ಡ್ ${match[2]} — ಐತಿಹಾಸಿಕ ಉಲ್ಲೇಖ)`,
  ],
  [
    /^(.+) \(Ward (\d+)\)$/,
    (match) => `${match[1]} (ವಾರ್ಡ್ ${match[2]})`,
  ],
  [
    /^Rule keywords matched more than one category\. (.+) is shown as a provisional suggestion based on the citizen-selected category tie-break; an officer should verify it\.$/,
    (match) => `ಒಂದಕ್ಕಿಂತ ಹೆಚ್ಚು ವರ್ಗಗಳ ನಿಯಮ ಪದಗಳು ಹೊಂದಿವೆ. ನಾಗರಿಕರು ಆಯ್ಕೆ ಮಾಡಿದ ವರ್ಗದ ಆಧಾರದಲ್ಲಿ ${KANNADA_COPY[match[1]] ?? match[1]} ಅನ್ನು ತಾತ್ಕಾಲಿಕ ಸಲಹೆಯಾಗಿ ತೋರಿಸಲಾಗಿದೆ; ಅಧಿಕಾರಿಯು ಪರಿಶೀಲಿಸಬೇಕು.`,
  ],
  [
    /^Matched (.+) in (.+) to (.+)\. This is a rule-based text match, not a verified classification\.$/,
    (match) => `${translateList(match[1])} ಎಂಬ ಪದಗಳು ${translateList(match[2])} ನಲ್ಲಿ ${KANNADA_COPY[match[3]] ?? match[3]} ವರ್ಗಕ್ಕೆ ಹೊಂದಿವೆ. ಇದು ನಿಯಮಾಧಾರಿತ ಪಠ್ಯ ಹೊಂದಾಣಿಕೆ; ಪರಿಶೀಲಿತ ವರ್ಗೀಕರಣವಲ್ಲ.`,
  ],
  [
    /^The suggestion differs from the citizen-selected category \((.+)\)\.$/,
    (match) => `ಈ ಸಲಹೆ ನಾಗರಿಕರು ಆಯ್ಕೆ ಮಾಡಿದ (${KANNADA_COPY[match[1]] ?? match[1]}) ವರ್ಗಕ್ಕಿಂತ ಭಿನ್ನವಾಗಿದೆ.`,
  ],
  [
    /^Alternative category: (.+) \(heuristic score ([\d.]+)\)\.$/,
    (match) => `ಪರ್ಯಾಯ ವರ್ಗ: ${KANNADA_COPY[match[1]] ?? match[1]} (ಅಂದಾಜು ಅಂಕ ${match[2]}).`,
  ],
  [
    /^The text explicitly contains potential critical-risk wording \((.+)\)\. This does not verify that the hazard exists; prompt officer assessment is recommended\.$/,
    (match) => `ಪಠ್ಯದಲ್ಲಿ ಸಂಭಾವ್ಯ ಗಂಭೀರ ಅಪಾಯವನ್ನು ಸೂಚಿಸುವ ಪದಗಳಿವೆ (${match[1]}). ಅಪಾಯ ನಿಜವಾಗಿದೆಯೆಂದು ಇದು ದೃಢಪಡಿಸುವುದಿಲ್ಲ; ಅಧಿಕಾರಿಯ ತ್ವರಿತ ಪರಿಶೀಲನೆ ಶಿಫಾರಸು ಮಾಡಲಾಗಿದೆ.`,
  ],
  [
    /^The text contains wording associated with a possible hazard \((.+)\)\. An officer must verify the condition and response urgency\.$/,
    (match) => `ಪಠ್ಯದಲ್ಲಿ ಸಂಭಾವ್ಯ ಅಪಾಯಕ್ಕೆ ಸಂಬಂಧಿಸಿದ ಪದಗಳಿವೆ (${match[1]}). ಸ್ಥಿತಿ ಮತ್ತು ಪ್ರತಿಕ್ರಿಯೆಯ ತುರ್ತು ಮಟ್ಟವನ್ನು ಅಧಿಕಾರಿಯು ಪರಿಶೀಲಿಸಬೇಕು.`,
  ],
  [
    /^The text mentions multiple urgency dimensions \((.+)\)\. The combination raises the advisory level but does not confirm the impact or its scale\.$/,
    (match) => `ಪಠ್ಯದಲ್ಲಿ ಹಲವು ತುರ್ತು ಅಂಶಗಳು ಉಲ್ಲೇಖವಾಗಿವೆ (${translateList(match[1])}). ಇವುಗಳ ಸಂಯೋಜನೆಯು ಸಲಹಾ ಮಟ್ಟವನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ; ಪರಿಣಾಮ ಅಥವಾ ಅದರ ಪ್ರಮಾಣವನ್ನು ದೃಢಪಡಿಸುವುದಿಲ್ಲ.`,
  ],
  [
    /^The text mentions (.+)\. This supports a cautious baseline assessment only; an officer must verify the reported details\.$/,
    (match) => `ಪಠ್ಯದಲ್ಲಿ ${translateList(match[1])} ಉಲ್ಲೇಖವಾಗಿದೆ. ಇದು ಎಚ್ಚರಿಕೆಯ ಪ್ರಾಥಮಿಕ ಮೌಲ್ಯಮಾಪನಕ್ಕೆ ಮಾತ್ರ ಆಧಾರ; ವರದಿ ಮಾಡಿದ ವಿವರಗಳನ್ನು ಅಧಿಕಾರಿಯು ಪರಿಶೀಲಿಸಬೇಕು.`,
  ],
  [
    /^No explicit urgency rule matched\. The (.+) suggestion mirrors the citizen-reported urgency \((.+)\); the text did not independently establish severity\.$/,
    (match) => `ಯಾವುದೇ ಸ್ಪಷ್ಟ ತುರ್ತು ನಿಯಮ ಹೊಂದಿಕೆಯಾಗಿಲ್ಲ. ${KANNADA_COPY[match[1]] ?? match[1]} ಸಲಹೆಯು ನಾಗರಿಕರು ವರದಿ ಮಾಡಿದ ತುರ್ತು ಮಟ್ಟವನ್ನು (${KANNADA_COPY[match[2]] ?? match[2]}) ಪ್ರತಿಬಿಂಬಿಸುತ್ತದೆ; ಪಠ್ಯದಿಂದ ತೀವ್ರತೆಯನ್ನು ಸ್ವತಂತ್ರವಾಗಿ ಸ್ಥಾಪಿಸಲಾಗಿಲ್ಲ.`,
  ],
  [
    /^The citizen-reported severity \((.+)\) is higher than the level indicated by the available text rules; the higher report is retained without independent verification\. (.+)$/,
    (match) => `ನಾಗರಿಕರು ವರದಿ ಮಾಡಿದ ತೀವ್ರತೆ (${KANNADA_COPY[match[1]] ?? match[1]}) ಲಭ್ಯ ಪಠ್ಯ ನಿಯಮಗಳು ಸೂಚಿಸಿದ ಮಟ್ಟಕ್ಕಿಂತ ಹೆಚ್ಚಾಗಿದೆ; ಸ್ವತಂತ್ರ ಪರಿಶೀಲನೆಯಿಲ್ಲದೆ ಹೆಚ್ಚಿನ ವರದಿಮಟ್ಟವನ್ನು ಉಳಿಸಲಾಗಿದೆ. ${translateInterfaceText(match[2], "kn")}`,
  ],
  [
    /^Affected-person wording is reported as "(.+)"; no count has been independently verified\.$/,
    (match) => `ಪರಿಣಾಮಕ್ಕೊಳಗಾದವರ ಕುರಿತು "${match[1]}" ಎಂದು ವರದಿಯಾಗಿದೆ; ಯಾವುದೇ ಸಂಖ್ಯೆಯನ್ನು ಸ್ವತಂತ್ರವಾಗಿ ಪರಿಶೀಲಿಸಿಲ್ಲ.`,
  ],
  [
    /^Reported issue: (.+)$/,
    (match) => `ವರದಿ ಮಾಡಿದ ಸಮಸ್ಯೆ: ${match[1]}`,
  ],
  [
    /^Citizen-selected category: (.+)$/,
    (match) => `ನಾಗರಿಕರು ಆಯ್ಕೆ ಮಾಡಿದ ವರ್ಗ: ${KANNADA_COPY[match[1]] ?? match[1]}`,
  ],
  [
    /^Reported location text: (.+)$/,
    (match) => `ವರದಿ ಮಾಡಿದ ಸ್ಥಳದ ವಿವರ: ${match[1]}`,
  ],
  [
    /^Citizen-reported urgency: (.+)$/,
    (match) => `ನಾಗರಿಕರು ವರದಿ ಮಾಡಿದ ತುರ್ತು ಮಟ್ಟ: ${KANNADA_COPY[match[1]] ?? match[1]}`,
  ],
  [
    /^Supporting text entries: (\d+); photo contents may be analyzed by the connected AI vision provider\.$/,
    (match) => `ಹೆಚ್ಚುವರಿ ಪಠ್ಯ ನಮೂದುಗಳು: ${match[1]}; ಸಂಪರ್ಕಿತವಾದ AI ದೃಷ್ಯ ಪೂರೈಕೆದಾರರ ಮೂಲಕ ಚಿತ್ರದ ಒಳವಿಷಯವನ್ನು ವಿಶ್ಲೇಷಿಸಬಹುದು.`,
  ],
  [
    /^Shared wording: (.+)\.$/,
    (match) => `ಹೊಂದುವ ಪದಗಳು: ${match[1]}.`,
  ],
  [
    /^Both reports use (.+)\.$/,
    (match) => `ಎರಡೂ ವರದಿಗಳು ${KANNADA_COPY[match[1]] ?? match[1]} ವರ್ಗವನ್ನು ಬಳಸುತ್ತವೆ.`,
  ],
  [
    /^Matched category rule for (.+)\.$/,
    (match) => `${KANNADA_COPY[match[1]] ?? match[1]} ವರ್ಗದ ನಿಯಮಕ್ಕೆ ಹೊಂದಿದೆ.`,
  ],
  [
    /^Version (\d+)$/,
    (match) => `ಆವೃತ್ತಿ ${match[1]}`,
  ],
  [
    /^(\d+) additional reports in this group$/,
    (match) => `ಈ ಗುಂಪಿನಲ್ಲಿ ಇನ್ನೂ ${match[1]} ವರದಿಗಳು`,
  ],
  [
    /^(.+): (.+)$/,
    (match) => `${KANNADA_COPY[match[1]] ?? match[1]}: ${match[2]}`,
  ],
];

export function translateInterfaceText(
  value: string,
  language: InterfaceLanguage
): string {
  if (language === "en" || !value) return value;
  const exact = KANNADA_COPY[value];
  if (exact) return exact;
  const alternativeSeparator = " Alternative category:";
  const alternativeIndex = value.indexOf(alternativeSeparator);
  if (alternativeIndex >= 0) {
    return `${translateInterfaceText(value.slice(0, alternativeIndex), language)} ${translateInterfaceText(value.slice(alternativeIndex + 1), language)}`;
  }
  const differenceSeparator =
    " The suggestion differs from the citizen-selected category";
  const differenceIndex = value.indexOf(differenceSeparator);
  if (differenceIndex >= 0) {
    return `${translateInterfaceText(value.slice(0, differenceIndex), language)} ${translateInterfaceText(value.slice(differenceIndex + 1), language)}`;
  }
  for (const [pattern, translate] of DYNAMIC_TRANSLATIONS) {
    const match = value.match(pattern);
    if (match) return translate(match);
  }
  return value;
}

export function hasKannadaTranslation(value: string): boolean {
  return Object.prototype.hasOwnProperty.call(KANNADA_COPY, value);
}
