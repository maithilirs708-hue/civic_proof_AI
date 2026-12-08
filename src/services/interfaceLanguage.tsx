"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import { translateInterfaceText } from "@/services/interfaceTranslations";

export type InterfaceLanguage = "en" | "kn";

const messages = {
  en: {
    "app.skip": "Skip to main content",
    "nav.primary": "Primary navigation",
    "nav.overview": "Overview",
    "nav.citizen": "Citizen Portal",
    "nav.report": "Report Problem",
    "nav.officer": "Officer Workbench",
    "nav.pulse": "CivicPulse",
    "nav.data": "Regional Data",
    "nav.signIn": "Sign in",
    "nav.signInDemo": "Sign in",
    "nav.reportAction": "Report a problem",
    "nav.openMenu": "Open navigation menu",
    "nav.closeMenu": "Close navigation menu",
    "nav.language": "Display language",
    "nav.languageScope":
      "This language selection applies throughout the application.",
    "sidebar.label": "Workspace navigation",
    "sidebar.workspaces": "Workspaces",
    "sidebar.overview": "Platform overview",
    "sidebar.complaints": "My complaints",
    "sidebar.report": "Report a problem",
    "sidebar.officer": "Officer workbench",
    "sidebar.pulse": "CivicPulse analytics",
    "sidebar.data": "Regional data",
    "demo.mode": "Demonstration Mode:",
    "demo.notice":
      "Synthetic demonstration records only. Role switching previews UI layouts and is not authentication; no passwords are collected or stored.",
    "demo.role": "Preview role",
    "demo.public": "Public view",
    "demo.citizen": "Citizen demo",
    "demo.officer": "Officer demo",
    "demo.refresh": "Refresh backend data",
    "demo.refreshTitle": "Reload complaint data from the backend",
    "demo.loading": "Loading complaint records from the CivicProof backend…",
    "demo.loadError": "Could not load CivicProof records:",
    "signIn.badge": "Secure account access",
    "signIn.title": "Sign in to CivicProof",
    "signIn.intro":
      "Use your registered email and password. Citizens can create an account.",
    "signIn.notice":
      "A citizen account is required to file complaints. Officer accounts are managed by the municipality.",
    "signIn.citizen": "Citizen Account",
    "signIn.citizenDescription":
      "Submit complaints, track progress, and review resolution evidence.",
    "signIn.officer": "Municipal Officer Account",
    "signIn.officerDescription":
      "Review priority queues, inspect evidence, and post updates.",
    "signIn.previewCitizen": "Citizen sign in",
    "signIn.previewOfficer": "Officer sign in",
    "signIn.registration": "New citizen?",
    "signIn.registrationLink": "Create an account",
    "report.title": "Report a civic problem",
    "report.intro":
      "Describe the issue clearly, add a photo if available, and provide location details. Unverified ward boundaries are never auto-assigned.",
    "report.back": "Back to My complaints",
    "report.scope":
      "This language selection applies throughout the application.",
    "report.detailsTitle": "1. Problem details",
    "report.detailsDescription":
      "Use plain, specific language so field staff can understand what needs attention.",
    "report.titleLabel": "Complaint title",
    "report.titlePlaceholder": "For example: blocked drain near the bus stop",
    "report.categoryLabel": "Civic service category",
    "report.categoryPlaceholder": "Select a service category",
    "report.severityLabel": "Reported urgency",
    "report.severityHelp":
      "This helps prioritize review. Municipal officers verify the final priority.",
    "report.descriptionLabel": "Detailed description",
    "report.descriptionPlaceholder":
      "Describe what happened, how long it has continued, and any safety or access impact.",
    "report.photosTitle": "2. Photographic evidence",
    "report.photosDescription":
      "Add clear photos of the issue if available. Photos help staff inspect the reported condition; when connected, image contents are automatically analyzed by the AI vision provider.",
    "report.photoUploadTitle": "Add photos (optional)",
    "report.resultTitle": "Title",
    "report.resultLocation": "Location",
    "report.resultJurisdiction": "Jurisdiction status",
    "report.locationTitle": "3. Location and jurisdiction check",
    "report.locationDescription":
      "Choose a historical ward or locality if known, enter a nearby landmark, or select a map pin.",
    "report.submitHelp":
      "This demonstration report and uploaded images are saved by the CivicProof backend.",
    "report.cancel": "Cancel",
    "report.submit": "Submit complaint",
    "report.submitting": "Submitting report…",
    "report.success": "Complaint recorded:",
    "report.saved":
      "Your report is saved to the backend and available in your Citizen Portal and tracking page.",
    "report.track": "Track this complaint",
    "report.viewMine": "View My complaints",
    "report.another": "Submit another report",
    "report.titleErrorRequired": "Enter a short complaint title.",
    "report.titleErrorLength": "Title must be at least 8 characters.",
    "report.descriptionErrorRequired": "Describe the problem and its impact.",
    "report.descriptionErrorLength":
      "Provide at least 20 characters so staff can review the issue.",
    "report.categoryError": "Select a civic service category.",
    "report.locationError":
      "Select a ward, historical locality, map pin, or nearby landmark.",
    "report.fixErrors":
      "Please review the highlighted fields before submitting:",
    "report.aiAnalyzing": "Analyzing uploaded images…",
    "report.aiAnalyzingHelp":
      "AI vision is inspecting your photos to suggest a category and urgency. This may take a few seconds.",
    "report.aiSuggestions": "AI image analysis suggestions",
    "report.aiCategoryLabel": "Suggested category:",
    "report.aiUrgencyLabel": "Suggested urgency:",
    "report.aiDetectedIssue": "Detected civic issue",
    "report.aiServiceGroup": "Recommended service group",
    "report.aiConfidence": "Confidence",
    "report.aiDamageDescription": "Visible damage description",
    "report.aiSafetyRisks": "Public safety risks",
    "report.aiUncertainty": "Uncertainty / limitations",
    "report.aiEvidenceLabel": "Evidence:",
    "report.aiCanEdit": "Review and adjust the suggestions above before submitting.",
    "report.aiApplyDescription": "Apply AI description",
    "report.aiRetryAnalysis": "Retry analysis",
    "upload.choose": "Choose photo",
    "upload.reading": "Reading preview…",
    "upload.remove": "Remove photo",
    "upload.selectedPhotos": "Selected photos",
    "upload.loading": "Loading map…",
    "location.scope": "Area or jurisdiction (optional)",
    "location.scopePlaceholder": "Select an area if known",
    "location.state": "State",
    "location.statePlaceholder": "Select a state",
    "location.district": "District",
    "location.districtPlaceholder": "Select a district",
    "location.municipality": "Municipality / Urban Local Body",
    "location.municipalityPlaceholder": "Select a municipality",
    "location.ward": "Ward identifier (historical reference)",
    "location.locality": "Historical locality reference (optional)",
    "location.landmark": "Street or nearby landmark",
    "location.landmarkPlaceholder":
      "For example: near the bus stand, opposite the school gate",
    "location.mapHelp":
      "Click the map or drag the marker to adjust the location, use your current GPS location, or enter coordinates below. The map does not show verified ward boundaries.",
    "location.mapInteractive":
      "Interactive OpenStreetMap location map. Click the map or drag the marker to adjust coordinates, or enter them in the fields provided.",
    "location.mapStatic":
      "OpenStreetMap location map showing the supplied location.",
    "location.mapPin": "Selected location map pin",
    "location.latitude": "Latitude",
    "location.longitude": "Longitude",
    "location.coordinatesTitle": "Map coordinates (optional)",
    "location.coordinatesHelp":
      "Coordinates are optional. If entered, provide both values within the displayed ranges.",
    "location.coordinatesPairError":
      "Enter both latitude and longitude, or leave both blank.",
    "location.coordinatesRangeError":
      "Enter a valid latitude from −90 to 90 and longitude from −180 to 180.",
    "location.clearPin": "Clear map pin",
    "location.selectedPin": "Selected coordinates:",
    "location.pending": "Location pending verification",
    "location.useCurrent": "Use My Current Location",
    "location.detecting": "Detecting your current location…",
    "location.geocoding": "Looking up street address…",
    "location.detectedAddress": "Detected address",
    "location.detectedAddressHelp":
      "Auto-filled from your pinned map location. Drag the marker or edit the address field above if inaccurate.",
    "location.retryAddress": "Retry address lookup",
    "location.errorDenied":
      "Location permission was denied. Click the map, drag a pin, or enter the address and coordinates manually.",
    "location.errorUnavailable":
      "Location services are unavailable on this device or browser. Place a pin on the map or enter the address manually.",
    "location.errorTimeout":
      "Location detection timed out. Please try again or place a pin on the map manually.",
    "location.errorGeneric":
      "Unable to detect your GPS location. Please place a pin on the map or enter the address manually.",
    "location.errorOfflineAddress":
      "Unable to look up the street address right now (offline or service busy). Your coordinates are kept; enter or verify the address manually.",
    "location.noAddressFound":
      "No readable street address was found for these coordinates. Please enter a nearby landmark or address.",
    "location.addressAttribution": "Address lookup powered by OpenStreetMap.",
    "location.searchLabel": "Search for a college, landmark, street, or address",
    "location.searchPlaceholder":
      "For example: Government College, Mangaluru, Karnataka",
    "location.searchButton": "Search place",
    "location.searching": "Searching places…",
    "location.searchResultsTitle": "Matching places (select one to move the map pin):",
    "location.searchNoResults":
      "No matching places were found. Try adding the town or landmark name, or click the map to pin the spot manually.",
    "location.searchError":
      "Place search is temporarily unavailable. You can still click the map or enter coordinates manually.",
    "location.searchMinChars": "Enter at least 2 characters to search.",
    "location.gpsAccuracy": "GPS accuracy:",
    "location.metersUnit": "m",
    "location.poorAccuracyWarning":
      "GPS accuracy is approximate. On laptops or indoor Wi-Fi, browser geolocation can drift toward a nearby road or landmark. Search for your exact place or drag the pin on the map.",
    "location.approximateAddressNote":
      "This address is an approximate nearby match from OpenStreetMap; your pinned coordinates are preserved unchanged. Edit the street/landmark field or drag the pin if needed.",
    "location.sourceGps": "Detected via GPS",
    "location.sourceSearch": "Selected from place search",
    "location.sourceMap": "Pinned / adjusted on map",
    "location.sourceManual": "Entered manually",
    "severity.Low": "Low",
    "severity.Moderate": "Moderate",
    "severity.High": "High",
    "severity.Urgent": "Urgent",
    "validation.pleaseCheck": "Please check this field.",
  },
  kn: {
    "app.skip": "ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ತೆರಳಿ",
    "nav.primary": "ಮುಖ್ಯ ನ್ಯಾವಿಗೇಷನ್",
    "nav.overview": "ಅವಲೋಕನ",
    "nav.citizen": "ನಾಗರಿಕರ ಪೋರ್ಟಲ್",
    "nav.report": "ಸಮಸ್ಯೆ ವರದಿ",
    "nav.officer": "ಅಧಿಕಾರಿ ಕಾರ್ಯಕ್ಷೇತ್ರ",
    "nav.pulse": "ಸಿವಿಕ್‌ಪಲ್ಸ್",
    "nav.data": "ಮೂಡುಬಿದಿರೆ ಮಾಹಿತಿ",
    "nav.signIn": "ಲಾಗಿನ್",
    "nav.signInDemo": "ಲಾಗಿನ್",
    "nav.reportAction": "ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ",
    "nav.openMenu": "ನ್ಯಾವಿಗೇಷನ್ ಮೆನು ತೆರೆಯಿರಿ",
    "nav.closeMenu": "ನ್ಯಾವಿಗೇಷನ್ ಮೆನು ಮುಚ್ಚಿ",
    "nav.language": "ಪ್ರದರ್ಶನ ಭಾಷೆ",
    "nav.languageScope":
      "ಈ ಭಾಷೆಯ ಆಯ್ಕೆ ಸಂಪೂರ್ಣ ಅಪ್ಲಿಕೇಶನ್‌ಗೆ ಅನ್ವಯಿಸುತ್ತದೆ.",
    "sidebar.label": "ಕಾರ್ಯಕ್ಷೇತ್ರ ನ್ಯಾವಿಗೇಷನ್",
    "sidebar.workspaces": "ಕಾರ್ಯಕ್ಷೇತ್ರಗಳು",
    "sidebar.overview": "ವೇದಿಕೆಯ ಅವಲೋಕನ",
    "sidebar.complaints": "ನನ್ನ ದೂರುಗಳು",
    "sidebar.report": "ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ",
    "sidebar.officer": "ಅಧಿಕಾರಿ ಕಾರ್ಯಕ್ಷೇತ್ರ",
    "sidebar.pulse": "ಸಿವಿಕ್‌ಪಲ್ಸ್ ವಿಶ್ಲೇಷಣೆ",
    "sidebar.data": "ಪ್ರದೇಶದ ಮಾಹಿತಿ",
    "demo.mode": "ಪ್ರದರ್ಶನ ಮೋಡ್:",
    "demo.notice":
      "ಇವು ಕೇವಲ ಕೃತಕ ಪ್ರದರ್ಶನ ದಾಖಲೆಗಳು. ಪಾತ್ರ ಬದಲಾವಣೆ ಸ್ಥಳೀಯವಾಗಿ ಪರದೆಗಳನ್ನು ಮಾತ್ರ ತೋರಿಸುತ್ತದೆ; ಇದು ದೃಢೀಕರಣವಲ್ಲ. ಪಾಸ್‌ವರ್ಡ್‌ಗಳನ್ನು ಸಂಗ್ರಹಿಸುವುದಿಲ್ಲ.",
    "demo.role": "ಪಾತ್ರದ ಪೂರ್ವವೀಕ್ಷಣೆ",
    "demo.public": "ಸಾರ್ವಜನಿಕ ವೀಕ್ಷಣೆ",
    "demo.citizen": "ನಾಗರಿಕ ಡೆಮೊ",
    "demo.officer": "ಅಧಿಕಾರಿ ಡೆಮೊ",
    "demo.refresh": "ಹಿಂದಿನ ದೂರು ಮಾಹಿತಿಯನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ",
    "demo.refreshTitle": "ಬ್ಯಾಕೆಂಡ್‌ನಿಂದ ದೂರು ಮಾಹಿತಿಯನ್ನು ಮರುಲೋಡ್ ಮಾಡಿ",
    "demo.loading": "CivicProof ಬ್ಯಾಕೆಂಡ್‌ನಿಂದ ದೂರು ದಾಖಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲಾಗುತ್ತಿದೆ…",
    "demo.loadError": "CivicProof ದಾಖಲೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ:",
    "signIn.badge": "ಸುರಕ್ಷಿತ ಖಾತೆ ಪ್ರವೇಶ",
    "signIn.title": "CivicProof ಗೆ ಲಾಗಿನ್",
    "signIn.intro":
      "ನಿಮ್ಮ ನೋಂದಾಯಿತ ಇಮೇಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ. ನಾಗರಿಕರು ಹೊಸ ಖಾತೆ ತೆರೆಯಬಹುದು.",
    "signIn.notice":
      "ದೂರು ಸಲ್ಲಿಸಲು ನಾಗರಿಕ ಖಾತೆ ಅಗತ್ಯ. ಅಧಿಕಾರಿ ಖಾತೆಗಳನ್ನು ನಗರಸಭೆ ನಿರ್ವಹಿಸುತ್ತದೆ.",
    "signIn.citizen": "ನಾಗರಿಕರ ಖಾತೆ",
    "signIn.citizenDescription":
      "ದೂರು ಸಲ್ಲಿಸಿ, ಪ್ರಗತಿಯನ್ನು ನೋಡಿ ಮತ್ತು ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ.",
    "signIn.officer": "ನಗರಸಭೆ ಅಧಿಕಾರಿ ಖಾತೆ",
    "signIn.officerDescription":
      "ಆದ್ಯತಾ ಪಟ್ಟಿಯನ್ನು ಪರಿಶೀಲಿಸಿ, ಸಾಕ್ಷ್ಯ ನೋಡಿ ಮತ್ತು ನವೀಕರಣಗಳನ್ನು ಪ್ರಕಟಿಸಿ.",
    "signIn.previewCitizen": "ನಾಗರಿಕರಾಗಿ ಲಾಗಿನ್",
    "signIn.previewOfficer": "ಅಧಿಕಾರಿಯಾಗಿ ಲಾಗಿನ್",
    "signIn.registration": "ಹೊಸ ನಾಗರಿಕರೇ?",
    "signIn.registrationLink": "ಖಾತೆ ತೆರೆಯಿರಿ",
    "report.title": "ನಾಗರಿಕ ಸಮಸ್ಯೆಯನ್ನು ವರದಿ ಮಾಡಿ",
    "report.intro":
      "ಸಮಸ್ಯೆಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ವಿವರಿಸಿ, ಸಾಧ್ಯವಾದರೆ ಫೋಟೋ ಸೇರಿಸಿ ಮತ್ತು ಸ್ಥಳದ ವಿವರ ನೀಡಿ. ಪರಿಶೀಲಿಸದ ವಾರ್ಡ್ ಗಡಿಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ನಿಯೋಜಿಸುವುದಿಲ್ಲ.",
    "report.back": "ನನ್ನ ದೂರುಗಳಿಗೆ ಹಿಂತಿರುಗಿ",
    "report.scope":
      "ಈ ಭಾಷೆಯ ಆಯ್ಕೆ ಸಂಪೂರ್ಣ ಅಪ್ಲಿಕೇಶನ್‌ಗೆ ಅನ್ವಯಿಸುತ್ತದೆ.",
    "report.detailsTitle": "1. ಸಮಸ್ಯೆಯ ವಿವರಗಳು",
    "report.detailsDescription":
      "ಕ್ಷೇತ್ರ ಸಿಬ್ಬಂದಿಗೆ ಸಮಸ್ಯೆ ಅರ್ಥವಾಗಲು ಸರಳವಾಗಿ ಮತ್ತು ನಿರ್ದಿಷ್ಟವಾಗಿ ಬರೆಯಿರಿ.",
    "report.titleLabel": "ದೂರಿನ ಶೀರ್ಷಿಕೆ",
    "report.titlePlaceholder": "ಉದಾಹರಣೆ: ಬಸ್ ನಿಲ್ದಾಣದ ಬಳಿ ಮುಚ್ಚಿದ ಚರಂಡಿ",
    "report.categoryLabel": "ನಾಗರಿಕ ಸೇವೆಯ ವರ್ಗ",
    "report.categoryPlaceholder": "ಸೇವೆಯ ವರ್ಗ ಆಯ್ಕೆಮಾಡಿ",
    "report.severityLabel": "ವರದಿಯಾದ ತುರ್ತು ಮಟ್ಟ",
    "report.severityHelp":
      "ಇದು ಪರಿಶೀಲನೆಗೆ ಆದ್ಯತೆ ನೀಡಲು ಸಹಾಯ ಮಾಡುತ್ತದೆ. ಅಂತಿಮ ಆದ್ಯತೆಯನ್ನು ನಗರಸಭೆ ಅಧಿಕಾರಿಗಳು ಪರಿಶೀಲಿಸುತ್ತಾರೆ.",
    "report.descriptionLabel": "ಸಮಸ್ಯೆಯ ಸಂಪೂರ್ಣ ವಿವರಣೆ",
    "report.descriptionPlaceholder":
      "ಏನಾಯಿತು, ಎಷ್ಟು ಕಾಲದಿಂದ ಇದೆ ಮತ್ತು ಸುರಕ್ಷತೆ ಅಥವಾ ಸಂಚಾರಕ್ಕೆ ಯಾವ ಪರಿಣಾಮವಿದೆ ಎಂದು ವಿವರಿಸಿ.",
    "report.photosTitle": "2. ಛಾಯಾಚಿತ್ರ ಸಾಕ್ಷ್ಯ",
    "report.photosDescription":
      "ಸಾಧ್ಯವಾದರೆ ಸಮಸ್ಯೆಯ ಸ್ಪಷ್ಟ ಫೋಟೋಗಳನ್ನು ಸೇರಿಸಿ. ಸಿಬ್ಬಂದಿ ಸ್ಥಳದ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಲು ಅವು ಸಹಾಯ ಮಾಡುತ್ತವೆ; ಚಿತ್ರಗಳನ್ನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ವಿಶ್ಲೇಷಿಸುವುದಿಲ್ಲ.",
    "report.photoUploadTitle": "ಫೋಟೋಗಳನ್ನು ಸೇರಿಸಿ (ಐಚ್ಛಿಕ)",
    "report.resultTitle": "ಶೀರ್ಷಿಕೆ",
    "report.resultLocation": "ಸ್ಥಳ",
    "report.resultJurisdiction": "ವ್ಯಾಪ್ತಿಯ ಸ್ಥಿತಿ",
    "report.locationTitle": "3. ಸ್ಥಳ ಮತ್ತು ವ್ಯಾಪ್ತಿ ಪರಿಶೀಲನೆ",
    "report.locationDescription":
      "ತಿಳಿದಿದ್ದರೆ ಹಿಂದಿನ ವಾರ್ಡ್ ಅಥವಾ ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಿ, ಹತ್ತಿರದ ಗುರುತನ್ನು ನಮೂದಿಸಿ ಅಥವಾ ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಆಯ್ಕೆಮಾಡಿ.",
    "report.submitHelp":
      "ಈ ಪ್ರದರ್ಶನ ದೂರು ಮತ್ತು ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ಚಿತ್ರಗಳನ್ನು CivicProof ಬ್ಯಾಕೆಂಡ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ.",
    "report.cancel": "ರದ್ದುಮಾಡಿ",
    "report.submit": "ದೂರು ಸಲ್ಲಿಸಿ",
    "report.submitting": "ದೂರು ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ…",
    "report.success": "ದೂರು ದಾಖಲಾಗಿದೆ:",
    "report.saved":
      "ನಿಮ್ಮ ದೂರು ಬ್ಯಾಕೆಂಡ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ. ನಾಗರಿಕರ ಪೋರ್ಟಲ್ ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್ ಪುಟದಲ್ಲಿ ನೋಡಬಹುದು.",
    "report.track": "ಈ ದೂರಿನ ಸ್ಥಿತಿ ನೋಡಿ",
    "report.viewMine": "ನನ್ನ ದೂರುಗಳನ್ನು ನೋಡಿ",
    "report.another": "ಇನ್ನೊಂದು ದೂರು ಸಲ್ಲಿಸಿ",
    "report.titleErrorRequired": "ದೂರಿನ ಚಿಕ್ಕ ಶೀರ್ಷಿಕೆಯನ್ನು ನಮೂದಿಸಿ.",
    "report.titleErrorLength": "ಶೀರ್ಷಿಕೆ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳಿರಬೇಕು.",
    "report.descriptionErrorRequired": "ಸಮಸ್ಯೆ ಮತ್ತು ಅದರ ಪರಿಣಾಮವನ್ನು ವಿವರಿಸಿ.",
    "report.descriptionErrorLength":
      "ಸಿಬ್ಬಂದಿ ಪರಿಶೀಲಿಸಲು ಕನಿಷ್ಠ 20 ಅಕ್ಷರಗಳನ್ನು ನಮೂದಿಸಿ.",
    "report.categoryError": "ನಾಗರಿಕ ಸೇವೆಯ ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    "report.locationError":
      "ವಾರ್ಡ್, ಹಿಂದಿನ ಸ್ಥಳದ ಉಲ್ಲೇಖ, ನಕ್ಷೆ ಪಿನ್ ಅಥವಾ ಹತ್ತಿರದ ಗುರುತನ್ನು ನೀಡಿ.",
    "report.fixErrors": "ಸಲ್ಲಿಸುವ ಮೊದಲು ಗುರುತಿಸಿದ ಕ್ಷೇತ್ರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ:",
    "report.aiAnalyzing": "ಅಪ್ಲೋಡ್ ಮಾಡೆದ ಚಿತ್ರಗಳನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ…",
    "report.aiAnalyzingHelp":
      "AI ದೃಷ್ಯವು ನಿಮ್ಮ ಚಿತ್ರಗಳನ್ನು ಪರೀಕ್ಷಿಸಿ ವರ್ಗ ಮತ್ತು ತುರ್ತು ಮಟ್ಟವನ್ನು ಸೂಚಿಸುತ್ತದೆ. ಈ ಪ್ರಕ್ರಿಯೆಗೆ ಕೆಲಸೆ ಸಮಯ ತೆಗೆದುಕೊಳ್ಳಬಹುದು.",
    "report.aiSuggestions": "AI ಚಿತ್ರ ವಿಶ್ಲೇಷಣೆಯ ಸಲಹೆಗಳು",
    "report.aiCategoryLabel": "ಸೂಚಿತ ವರ್ಗ:",
    "report.aiUrgencyLabel": "ಸೂಚಿತ ತುರ್ತು ಮಟ್ಟ:",
    "report.aiDetectedIssue": "ಶೋಧಿತ ನಾಗರಿಕ ಸಮಸ್ಯೆ",
    "report.aiServiceGroup": "ಶಿಫಾರಸು செய்யப்பட்ட ಸೇವಾ ಗುಂಪು",
    "report.aiConfidence": "ವಿಶ್ವಾಸದ ಮಟ್ಟ",
    "report.aiDamageDescription": "ದೃಶ್ಯ ಹಾನಿಯ ವಿವರಣೆ",
    "report.aiSafetyRisks": "ಸಾರ್ವಜನಿಕ ಸುರಕ್ಷತಾ ಅಪಾಯಗಳು",
    "report.aiUncertainty": "ಅನಿಶ್ಚಿತತೆ / ಮಿತಿಗಳು",
    "report.aiEvidenceLabel": "ಪುರಾವೆ:",
    "report.aiCanEdit": "ಸಲ್ಲಿಸುವ ಮೊದಲು ಮೇಲಿನ ಸಲಹೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಬದಲಾಯಿಸಬಹುದು.",
    "report.aiApplyDescription": "AI ವಿವರಣೆಯನ್ನು ಅನ್ವಯಿಸಿ",
    "report.aiRetryAnalysis": "ವಿಶ್ಲೇಷಣೆಯನ್ನು ಮರುಪ್ರಯತ್ನಿಸಿ",
    "upload.choose": "ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ",
    "upload.reading": "ಪೂರ್ವವೀಕ್ಷಣೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
    "upload.remove": "ಫೋಟೋ ತೆಗೆದುಹಾಕಿ",
    "upload.selectedPhotos": "ಆಯ್ಕೆ ಮಾಡಿದ ಫೋಟೋಗಳು",
    "upload.loading": "ನಕ್ಷೆ ಲೋಡ್ ಆಗುತ್ತಿದೆ…",
    "location.scope": "ಪ್ರದೇಶ ಅಥವಾ ವ್ಯಾಪ್ತಿ (ಐಚ್ಛಿಕ)",
    "location.scopePlaceholder": "ತಿಳಿದಿದ್ದರೆ ಪ್ರದೇಶ ಆಯ್ಕೆಮಾಡಿ",
    "location.state": "ರಾಜ್ಯ",
    "location.statePlaceholder": "ರಾಜ್ಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    "location.district": "ಜಿಲ್ಲೆ",
    "location.districtPlaceholder": "ಜಿಲ್ಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    "location.municipality": "ನಗರ ಪಾಲಿಕೆ / nagarabadeya sthaliya deha",
    "location.municipalityPlaceholder": "ನಗರ ಪಾಲಿಕೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    "location.ward": "ವಾರ್ಡ್ ಗುರುತು (ಹಿಂದಿನ ಉಲ್ಲೇಖ)",
    "location.locality": "ಹಿಂದಿನ ಸ್ಥಳದ ಉಲ್ಲೇಖ (ಐಚ್ಛಿಕ)",
    "location.landmark": "ರಸ್ತೆ ಅಥವಾ ಹತ್ತಿರದ ಗುರುತು",
    "location.landmarkPlaceholder":
      "ಉದಾಹರಣೆ: ಬಸ್ ನಿಲ್ದಾಣದ ಬಳಿ, ಶಾಲೆಯ ಗೇಟಿನ ಎದುರು",
    "location.mapHelp":
      "ಸ್ಥಳವನ್ನು ಸರಿಹೊಂದಿಸಲು ನಕ್ಷೆಯನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ ಅಥವಾ ಪಿನ್ ಅನ್ನು ಎಳೆಯಿರಿ, ನಿಮ್ಮ ಪ್ರಸ್ತುತ GPS ಸ್ಥಳವನ್ನು ಬಳಸಿ ಅಥವಾ ಕೆಳಗೆ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ನಮೂದಿಸಿ. ಈ ನಕ್ಷೆಯಲ್ಲಿ ಪರಿಶೀಲಿತ ವಾರ್ಡ್ ಗಡಿಗಳಿಲ್ಲ.",
    "location.mapInteractive":
      "ಸಂವಾದಾತ್ಮಕ OpenStreetMap ಸ್ಥಳ ನಕ್ಷೆ. ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಸರಿಹೊಂದಿಸಲು ನಕ್ಷೆಯನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ, ಪಿನ್ ಅನ್ನು ಎಳೆಯಿರಿ ಅಥವಾ ನೀಡಿರುವ ಕ್ಷೇತ್ರಗಳಲ್ಲಿ ನಮೂದಿಸಿ.",
    "location.mapStatic":
      "ಒದಗಿಸಿದ ಸ್ಥಳವನ್ನು ತೋರಿಸುವ OpenStreetMap ನಕ್ಷೆ.",
    "location.mapPin": "ಆಯ್ಕೆ ಮಾಡಿದ ಸ್ಥಳದ ನಕ್ಷೆ ಪಿನ್",
    "location.latitude": "ಅಕ್ಷಾಂಶ",
    "location.longitude": "ರೇಖಾಂಶ",
    "location.coordinatesTitle": "ನಕ್ಷೆಯ ನಿರ್ದೇಶಾಂಕಗಳು (ಐಚ್ಛಿಕ)",
    "location.coordinatesHelp":
      "ನಿರ್ದೇಶಾಂಕಗಳು ಐಚ್ಛಿಕ. ನಮೂದಿಸಿದರೆ ತೋರಿಸಿರುವ ಮಿತಿಗಳೊಳಗೆ ಎರಡೂ ಮೌಲ್ಯಗಳನ್ನು ನೀಡಿ.",
    "location.coordinatesPairError":
      "ಅಕ್ಷಾಂಶ ಮತ್ತು ರೇಖಾಂಶ ಎರಡನ್ನೂ ನಮೂದಿಸಿ ಅಥವಾ ಎರಡನ್ನೂ ಖಾಲಿ ಬಿಡಿ.",
    "location.coordinatesRangeError":
      "ಅಕ್ಷಾಂಶ −90 ರಿಂದ 90 ಮತ್ತು ರೇಖಾಂಶ −180 ರಿಂದ 180 ರೊಳಗೆ ಇರಲಿ.",
    "location.clearPin": "ನಕ್ಷೆ ಪಿನ್ ಅಳಿಸಿ",
    "location.selectedPin": "ಆಯ್ಕೆ ಮಾಡಿದ ನಿರ್ದೇಶಾಂಕಗಳು:",
    "location.pending": "ಸ್ಥಳ ಪರಿಶೀಲನೆ ಬಾಕಿಯಿದೆ",
    "location.useCurrent": "ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳವನ್ನು ಬಳಸಿ",
    "location.detecting": "ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳವನ್ನು ಪತ್ತೆಹಚ್ಚಲಾಗುತ್ತಿದೆ…",
    "location.geocoding": "ರಸ್ತೆ ವಿಳಾಸವನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ…",
    "location.detectedAddress": "ಪತ್ತೆಯಾದ ವಿಳಾಸ",
    "location.detectedAddressHelp":
      "ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಮಾಡಿದ ಸ್ಥಳದಿಂದ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಭರ್ತಿಯಾಗಿದೆ. ತಪ್ಪಾಗಿದ್ದರೆ ಪಿನ್ ಅನ್ನು ಎಳೆಯಿರಿ ಅಥವಾ ಮೇಲಿನ ವಿಳಾಸವನ್ನು ತಿದ್ದುಪಡಿ ಮಾಡಿ.",
    "location.retryAddress": "ವಿಳಾಸ ಹುಡುಕಾಟವನ್ನು ಮರುಪ್ರಯತ್ನಿಸಿ",
    "location.errorDenied":
      "ಸ್ಥಳದ ಅನುಮತಿಯನ್ನು ನಿರಾಕರಿಸಲಾಗಿದೆ. ನಕ್ಷೆಯನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ, ಪಿನ್ ಎಳೆಯಿರಿ ಅಥವಾ ವಿಳಾಸ ಮತ್ತು ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಿ.",
    "location.errorUnavailable":
      "ಈ ಸಾಧನ ಅಥವಾ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಸ್ಥಳ ಸೇವೆ ಲಭ್ಯವಿಲ್ಲ. ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಇರಿಸಿ ಅಥವಾ ವಿಳಾಸವನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಿ.",
    "location.errorTimeout":
      "ಸ್ಥಳ ಪತ್ತೆ ಸಮಯ ಮೀರಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಅನ್ನು ಕೈಯಾರೆ ಇರಿಸಿ.",
    "location.errorGeneric":
      "ನಿಮ್ಮ GPS ಸ್ಥಳವನ್ನು ಪತ್ತೆಹಚ್ಚಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಇರಿಸಿ ಅಥವಾ ವಿಳಾಸವನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಿ.",
    "location.errorOfflineAddress":
      "ಈಗ ರಸ್ತೆ ವಿಳಾಸವನ್ನು ಹುಡುಕಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ (ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದಿರಬಹುದು ಅಥವಾ ಸೇವೆ ಕಾರ್ಯನಿರತವಾಗಿದೆ). ನಿಮ್ಮ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ; ವಿಳಾಸವನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಿ ಅಥವಾ ಪರಿಶೀಲಿಸಿ.",
    "location.noAddressFound":
      "ಈ ನಿರ್ದೇಶಾಂಕಗಳಿಗೆ ಓದಬಲ್ಲ ರಸ್ತೆ ವಿಳಾಸ ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಹತ್ತಿರದ ಗುರುತು ಅಥವಾ ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ.",
    "location.addressAttribution": "ವಿಳಾಸ ಹುಡುಕಾಟವು OpenStreetMap ಆಧಾರಿತವಾಗಿದೆ.",
    "location.searchLabel": "ಕಾಲೇಜು, ಗುರುತು, ರಸ್ತೆ ಅಥವಾ ವಿಳಾಸವನ್ನು ಹುಡುಕಿ",
    "location.searchPlaceholder":
      "ಉದಾಹರಣೆ: ಸರ್ಕಾರಿ ಕಾಲೇಜು, ಮಂಗಳೂರು, ಕರ್ನಾಟಕ",
    "location.searchButton": "ಸ್ಥಳ ಹುಡುಕಿ",
    "location.searching": "ಸ್ಥಳಗಳನ್ನು ಹುಡುಕಲಾಗುತ್ತಿದೆ…",
    "location.searchResultsTitle": "ಹೊಂದಾಣಿಕೆಯ ಸ್ಥಳಗಳು (ನಕ್ಷೆ ಪಿನ್ ಸರಿಸಲು ಒಂದನ್ನು ಆಯ್ಕೆಮಾಡಿ):",
    "location.searchNoResults":
      "ಯಾವುದೇ ಹೊಂದಾಣಿಕೆಯ ಸ್ಥಳ ಕಂಡುಬಂದಿಲ್ಲ. ಪಟ್ಟಣ ಅಥವಾ ಹತ್ತಿರದ ಗುರುತನ್ನು ಸೇರಿಸಿ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಇರಿಸಿ.",
    "location.searchError":
      "ಸ್ಥಳ ಹುಡುಕಾಟ ಈಗ ಲಭ್ಯವಿಲ್ಲ. ನೀವು ನಕ್ಷೆಯನ್ನು ಕ್ಲಿಕ್ ಮಾಡಿ ಅಥವಾ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಕೈಯಾರೆ ನಮೂದಿಸಬಹುದು.",
    "location.searchMinChars": "ಹುಡುಕಲು ಕನಿಷ್ಠ 2 ಅಕ್ಷರಗಳನ್ನು ನಮೂದಿಸಿ.",
    "location.gpsAccuracy": "GPS ನಿಖರತೆ:",
    "location.metersUnit": "ಮೀ",
    "location.poorAccuracyWarning":
      "GPS ನಿಖರತೆ ಅಂದಾಜು ಮಾತ್ರ. ಲ್ಯಾಪ್‌ಟಾಪ್ ಅಥವಾ ಒಳಾಂಗಣ ವೈ-ಫೈನಲ್ಲಿ ಬ್ರೌಸರ್ ಸ್ಥಳವು ಹತ್ತಿರದ ರಸ್ತೆ ಅಥವಾ ಗುರುತಿನ ಕಡೆ ಸರಿಯಬಹುದು. ನಿಖರವಾದ ಸ್ಥಳವನ್ನು ಹುಡುಕಿ ಅಥವಾ ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ ಅನ್ನು ಎಳೆಯಿರಿ.",
    "location.approximateAddressNote":
      "ಈ ವಿಳಾಸವು OpenStreetMap ನ ಹತ್ತಿರದ ಅಂದಾಜು ಹೊಂದಾಣಿಕೆಯಾಗಿದೆ; ನಿಮ್ಮ ಪಿನ್ ಮಾಡಿದ ನಿರ್ದೇಶಾಂಕಗಳನ್ನು ಬದಲಾಯಿಸದೆ ಉಳಿಸಲಾಗಿದೆ. ಅಗತ್ಯವಿದ್ದರೆ ವಿಳಾಸವನ್ನು ತಿದ್ದುಪಡಿ ಮಾಡಿ ಅಥವಾ ಪಿನ್ ಎಳೆಯಿರಿ.",
    "location.sourceGps": "GPS ಮೂಲಕ ಪತ್ತೆಯಾಗಿದೆ",
    "location.sourceSearch": "ಸ್ಥಳ ಹುಡುಕಾಟದಿಂದ ಆಯ್ಕೆಮಾಡಲಾಗಿದೆ",
    "location.sourceMap": "ನಕ್ಷೆಯಲ್ಲಿ ಪಿನ್ / ಸರಿಹೊಂದಿಸಲಾಗಿದೆ",
    "location.sourceManual": "ಕೈಯಾರೆ ನಮೂದಿಸಲಾಗಿದೆ",
    "severity.Low": "ಕಡಿಮೆ",
    "severity.Moderate": "ಮಧ್ಯಮ",
    "severity.High": "ಹೆಚ್ಚು",
    "severity.Urgent": "ತುರ್ತು",
    "validation.pleaseCheck": "ಈ ಕ್ಷೇತ್ರವನ್ನು ಪರಿಶೀಲಿಸಿ.",
  },
} as const;

export type InterfaceMessageKey = keyof typeof messages.en;

interface InterfaceLanguageContextValue {
  readonly language: InterfaceLanguage;
  readonly setLanguage: (language: InterfaceLanguage) => void;
  readonly t: (key: InterfaceMessageKey) => string;
  readonly text: (value: string) => string;
}

const InterfaceLanguageContext =
  createContext<InterfaceLanguageContextValue | null>(null);

const LANGUAGE_STORAGE_KEY = "civicproof-language";
const languageListeners = new Set<() => void>();
let currentLanguage: InterfaceLanguage = "en";
let hasReadStoredLanguage = false;

function getLanguageSnapshot(): InterfaceLanguage {
  if (!hasReadStoredLanguage) {
    hasReadStoredLanguage = true;
    try {
      const savedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (savedLanguage === "en" || savedLanguage === "kn") {
        currentLanguage = savedLanguage;
      }
    } catch (error) {
      console.error("Could not restore the saved interface language.", error);
    }
  }
  return currentLanguage;
}

function notifyLanguageListeners() {
  languageListeners.forEach((listener) => listener());
}

function handleStoredLanguageChange(event: StorageEvent) {
  if (event.key !== LANGUAGE_STORAGE_KEY && event.key !== null) return;
  currentLanguage =
    event.key === LANGUAGE_STORAGE_KEY && event.newValue === "kn" ? "kn" : "en";
  hasReadStoredLanguage = true;
  notifyLanguageListeners();
}

function subscribeToLanguage(listener: () => void) {
  languageListeners.add(listener);
  if (languageListeners.size === 1) {
    window.addEventListener("storage", handleStoredLanguageChange);
  }
  return () => {
    languageListeners.delete(listener);
    if (languageListeners.size === 0) {
      window.removeEventListener("storage", handleStoredLanguageChange);
    }
  };
}

function setInterfaceLanguage(language: InterfaceLanguage) {
  currentLanguage = language;
  hasReadStoredLanguage = true;
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch (error) {
    console.error("Could not save the selected interface language.", error);
  }
  notifyLanguageListeners();
}

export function InterfaceLanguageProvider({
  children,
}: {
  readonly children: React.ReactNode;
}) {
  const pathname = usePathname();
  const language = useSyncExternalStore(
    subscribeToLanguage,
    getLanguageSnapshot,
    (): InterfaceLanguage => "en"
  );
  useEffect(() => {
    const title =
      language === "kn"
        ? "CivicProof AI — ಭಾರತದ ನಾಗರಿಕ ದೂರು ಮತ್ತು ಹೊಣೆಗಾರಿಕೆ ವೇದಿಕೆ"
        : "CivicProof AI — India's Civic Grievance & Accountability Platform";
    const descriptionText =
      language === "kn"
        ? "ಭಾರತದಲ್ಲಿ ಯಾವುದಾದರೂ ಒಂದಾದ ಸ್ಥಳೀಯ ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ, ನಗರಸಭೆಯ ಪರಿಶೀಲನೆಯನ್ನು ಅನುಸರಿಸಿ ಮತ್ತು ಪರಿಹಾರದ ಸಾಕ್ಷ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ."
        : "Report a local problem anywhere in India, follow municipal review, and verify resolution evidence.";
    const updateDocumentMetadata = () => {
      if (document.documentElement.lang !== language) {
        document.documentElement.lang = language;
      }
      if (document.title !== title) document.title = title;
      const description = document.querySelector<HTMLMetaElement>(
        'meta[name="description"]'
      );
      if (description && description.content !== descriptionText) {
        description.content = descriptionText;
      }
    };
    updateDocumentMetadata();
    const observer = new MutationObserver(updateDocumentMetadata);
    observer.observe(document.head, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    return () => observer.disconnect();
  }, [language, pathname]);
  const t = useCallback(
    (key: InterfaceMessageKey) => messages[language][key],
    [language]
  );
  const text = useCallback(
    (value: string) => translateInterfaceText(value, language),
    [language]
  );
  const value = useMemo(
    () => ({ language,     setLanguage: setInterfaceLanguage, t, text }),
    [language, t, text]
  );

  return (
    <InterfaceLanguageContext.Provider value={value}>
      {children}
    </InterfaceLanguageContext.Provider>
  );
}

export function useInterfaceLanguage() {
  const context = useContext(InterfaceLanguageContext);
  if (!context) {
    throw new Error(
      "useInterfaceLanguage must be used within InterfaceLanguageProvider."
    );
  }
  return context;
}
