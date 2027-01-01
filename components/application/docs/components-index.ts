import { RiFontSize, RiPaletteLine } from "@remixicon/react";

/** Shared catalogue for navigation and static local documentation. */
export type Entry = {
  name: string;
  href: string;
  description: string;
  tier: "free" | "pro";
  status: "shipped" | "planned";
  isNew?: boolean;
  /** Optional leading icon - used by the Foundations entries. */
  icon?: typeof RiPaletteLine;
};

const foundations: Entry[] = [
  {
    name: "Color",
    href: "/components/color",
    description: "The full palette and semantic tokens.",
    tier: "free",
    status: "shipped",
    icon: RiPaletteLine,
  },
  {
    name: "Typography",
    href: "/components/typography",
    description: "Type scale, weights, and text styles.",
    tier: "free",
    status: "shipped",
    icon: RiFontSize,
  },
];

const components: Entry[] = [
  { name: "Accordion", href: "/components/accordion", description: "FAQs and settings that open in place.", tier: "free", status: "shipped", isNew: true },
  { name: "Announcement", href: "/components/announcement", description: "Dismissible banner for product news.", tier: "free", status: "shipped" },
  { name: "Avatar", href: "/components/avatar", description: "User photo with initials fallback.", tier: "free", status: "shipped" },
  { name: "Breadcrumb", href: "/components/breadcrumb", description: "Path trail with collapsing levels.", tier: "free", status: "shipped" },
  { name: "Button", href: "/components/button", description: "Primary, secondary, ghost, and danger actions, labeled or icon-only.", tier: "free", status: "shipped" },
  { name: "Button Group", href: "/components/button-group", description: "Fused row of selectable buttons.", tier: "free", status: "shipped" },
  { name: "Carousel", href: "/components/carousel", description: "Slide through cards with snap, arrows and dots.", tier: "free", status: "shipped", isNew: true },
  { name: "Checkbox", href: "/components/checkbox", description: "Animated tick, card variant, two sizes.", tier: "free", status: "shipped" },
  { name: "Chip", href: "/components/chip", description: "Compact removable filter tokens.", tier: "free", status: "shipped" },
  { name: "Close Button", href: "/components/close-button", description: "The little ×, done properly.", tier: "free", status: "shipped" },
  { name: "Command Palette", href: "/components/command-palette", description: "Every page and action behind ⌘K.", tier: "free", status: "shipped", isNew: true },
  { name: "Token Input", href: "/components/token-input", description: "@ mentions and / commands as tokens.", tier: "free", status: "shipped", isNew: true },
  { name: "Context Menu", href: "/components/context-menu", description: "Right-click actions, with submenus.", tier: "free", status: "shipped", isNew: true },
  { name: "Color Picker", href: "/components/color-picker", description: "Pick by eye, by hex, or from presets.", tier: "free", status: "shipped", isNew: true },
  { name: "Combobox", href: "/components/combobox", description: "Type to filter a list, then pick.", tier: "free", status: "shipped", isNew: true },
  { name: "Date Calendar", href: "/components/date-calendar", description: "A month on the page for dates and ranges.", tier: "free", status: "shipped", isNew: true },
  { name: "Date Picker", href: "/components/date-picker", description: "Popover calendar for single dates.", tier: "free", status: "shipped" },
  { name: "Divider", href: "/components/divider", description: "Single, double, and filled content separators.", tier: "free", status: "shipped", isNew: true },
  { name: "Drawer", href: "/components/drawer", description: "Side panels and bottom sheets from any edge.", tier: "free", status: "shipped", isNew: true },
  { name: "Dropdown", href: "/components/dropdown", description: "Composable menus - teams, models, actions.", tier: "free", status: "shipped" },
  { name: "File Upload", href: "/components/file-upload", description: "Drag, validate, and track upload progress.", tier: "free", status: "shipped" },
  { name: "Input", href: "/components/input", description: "Text field with addons and validation.", tier: "free", status: "shipped" },
  { name: "Input OTP", href: "/components/input-otp", description: "One-time-code boxes with paste and autofill.", tier: "free", status: "shipped" },
  { name: "Link Button", href: "/components/link-button", description: "Inline text action styled like a link.", tier: "free", status: "shipped" },
  { name: "Meter", href: "/components/meter", description: "Usage against a limit, toned as it fills.", tier: "free", status: "shipped", isNew: true },
  { name: "Modal", href: "/components/modal", description: "Dialogs and alert dialogs over a dimmed page.", tier: "free", status: "shipped", isNew: true },
  { name: "Notification", href: "/components/notification", description: "Status messages with icons, avatars, and actions.", tier: "free", status: "shipped" },
  { name: "Number Field", href: "/components/number-field", description: "Numbers with steppers, units, and limits.", tier: "free", status: "shipped", isNew: true },
  { name: "Pagination", href: "/components/pagination", description: "Page numbers with truncation.", tier: "free", status: "shipped" },
  { name: "Popover", href: "/components/popover", description: "Rich content anchored to a trigger, arrow optional.", tier: "free", status: "shipped", isNew: true },
  { name: "Progress", href: "/components/progress", description: "Bars and rings, determinate or sweeping.", tier: "free", status: "shipped", isNew: true },
  { name: "Radio", href: "/components/radio", description: "Gradient dot, card variant, two sizes.", tier: "free", status: "shipped" },
  { name: "Segmented Control", href: "/components/segmented-control", description: "Sliding pill option switcher.", tier: "free", status: "shipped" },
  { name: "Search Field", href: "/components/search-field", description: "Type to filter, Escape to clear.", tier: "free", status: "shipped", isNew: true },
  { name: "Select", href: "/components/select", description: "Single-choice listbox with search.", tier: "free", status: "shipped" },
  { name: "Skeleton", href: "/components/skeleton", description: "Placeholders that blur into real content.", tier: "free", status: "shipped", isNew: true },
  { name: "Slider", href: "/components/slider", description: "Single-value and min/max range selection.", tier: "free", status: "shipped", isNew: true },
  { name: "Social Button", href: "/components/social-button", description: "Sign-in buttons for 24 providers, logos included.", tier: "free", status: "shipped" },
  { name: "Spinner", href: "/components/spinner", description: "Layered orbiting light for work in progress.", tier: "free", status: "shipped", isNew: true },
  { name: "Switch", href: "/components/switch", description: "On/off toggle with spring motion.", tier: "free", status: "shipped" },
  { name: "Table", href: "/components/table", description: "Sortable columns, sticky header.", tier: "free", status: "shipped" },
  { name: "Tabs", href: "/components/tabs", description: "Underline and pill tab lists.", tier: "free", status: "shipped" },
  { name: "Tag Group", href: "/components/tag-group", description: "Tags to filter by, pick from, or remove.", tier: "free", status: "shipped", isNew: true },
  { name: "Textarea", href: "/components/textarea", description: "Multiline field with auto-grow and character count.", tier: "free", status: "shipped", isNew: true },
  { name: "Time Field", href: "/components/time-field", description: "Times typed segment by segment.", tier: "free", status: "shipped", isNew: true },
  { name: "Toast", href: "/components/toast", description: "toast() from anywhere, stacked and timed.", tier: "free", status: "shipped", isNew: true },
  { name: "Tree View", href: "/components/tree-view", description: "Nested folders with selection and keyboard navigation.", tier: "free", status: "shipped", isNew: true },
  { name: "Tooltip", href: "/components/tooltip", description: "Positioned hints on hover and focus.", tier: "free", status: "shipped" },
];

const blocks: Entry[] = [
  { name: "Composer", tier: "pro", status: "shipped", href: "/components/composer", description: "Compose messages with mentions, attachments and search." },
  { name: "Agent Thinking", href: "/components/agent-thinking", description: "Agent thinking indicators for chat composers.", tier: "free", status: "shipped", isNew: true },
  { name: "Composer Loader", href: "/components/composer-loader", description: "Orbiting light band for a working composer.", tier: "free", status: "shipped", isNew: true },
  { name: "Composer Panel", href: "/components/composer-panel", description: "Two-row chat input with permission modes.", tier: "pro", status: "shipped", isNew: true },
  { name: "Composer Attachments", href: "/components/composer-attachments", description: "File tiles landing one by one above the prompt.", tier: "pro", status: "shipped", isNew: true },
  { name: "Auth Card", href: "/components/auth-card", description: "Sign-in and sign-up blocks with social login.", tier: "free", status: "shipped", isNew: true },
  { name: "Web Search", href: "/components/web-search", description: "Research trail with the sources an agent opened.", tier: "pro", status: "shipped", isNew: true },
  { name: "Task List", href: "/components/task-list", description: "Streaming agent log that reveals step by step.", tier: "pro", status: "shipped", isNew: true },
  { name: "Agent Limits", href: "/components/agent-limits-card", description: "Context window and plan usage limits.", tier: "pro", status: "shipped", isNew: true },
  { name: "Questionnaire", href: "/components/questionnaire", description: "Plan-mode questions, one step at a time.", tier: "pro", status: "shipped", isNew: true },
  { name: "Agent Creator", href: "/components/agent-creator", description: "Create an agent’s identity, animated avatar, and voice preferences.", tier: "pro", status: "shipped", isNew: true },
  { name: "Agent Progress", href: "/components/agent-progress", description: "Collapsible progress for multi-step AI tasks.", tier: "pro", status: "shipped" },
  { name: "Calendar", href: "/components/calendar", description: "Full month view with event pills.", tier: "pro", status: "shipped" },
  { name: "Data Grid", href: "/components/data-grid", description: "Editable spreadsheet with selection, filters, and live summaries.", tier: "free", status: "shipped", isNew: true },
  { name: "Data Table", href: "/components/data-table", description: "Filters, selection, and pagination wired up.", tier: "free", status: "shipped" },
  { name: "Notification Center", href: "/components/notification-center", description: "Grouped activity inbox with tabs and actions.", tier: "free", status: "shipped" },
  { name: "Settings Modal", href: "/components/settings-modal", description: "Multi-page settings in a controlled dialog.", tier: "free", status: "shipped" },
  { name: "Sidebar", href: "/components/sidebar", description: "Left, top, mixed, double and grouped navigation with a mobile drawer.", tier: "free", status: "shipped" },
  { name: "Stat Cards", href: "/components/stat-cards", description: "KPI cards with delta chips or a footer band.", tier: "free", status: "shipped", isNew: true },
];

const generativeUi: Entry[] = [
  { name: "Places Map", href: "/components/places-map", description: "Map answer card for restaurants, hotels, cinemas, sights, flats and gyms.", tier: "pro", status: "shipped", isNew: true },
  { name: "Weather", href: "/components/weather", description: "Weather answer card over a live sky that rains, snows and storms.", tier: "pro", status: "shipped", isNew: true },
];

const charts: Entry[] = [
  { name: "Revenue Chart", href: "/components/revenue-chart-card", description: "This year against last, area over a dashed line.", tier: "free", status: "shipped", isNew: true },
  { name: "Activity Rings", href: "/components/activity-rings-card", description: "Concentric progress rings, Apple style.", tier: "pro", status: "shipped" },
  { name: "Area Chart", href: "/components/area-chart-card", description: "Stacked, overlapping or 100% area series.", tier: "pro", status: "shipped", isNew: true },
  { name: "Bar List", href: "/components/bar-list-card", description: "Ranked breakdown rows with share bars and tabs.", tier: "pro", status: "shipped", isNew: true },
  { name: "Combo Chart", href: "/components/combo-chart-card", description: "Bars and a line on independent axes.", tier: "pro", status: "shipped", isNew: true },
  { name: "Contributions", href: "/components/contributions-card", description: "GitHub-style activity heatmap.", tier: "pro", status: "shipped" },
  { name: "Earnings Chart", href: "/components/earnings-chart-card", description: "Bar chart with period comparison.", tier: "pro", status: "shipped" },
  { name: "Funnel Chart", href: "/components/funnel-chart-card", description: "Flow funnel with tapered stages and conversion pills.", tier: "pro", status: "shipped", isNew: true },
  { name: "Heatmap Chart", href: "/components/heatmap-chart-card", description: "Matrix heatmap with a theme-following ramp.", tier: "pro", status: "shipped", isNew: true },
  { name: "Most Active Days", href: "/components/most-active-days-card", description: "Weekday bars linked to the rings.", tier: "pro", status: "shipped" },
  { name: "Radar Chart", href: "/components/radar-chart-card", description: "Filled, dotted, lines, and score radars.", tier: "pro", status: "shipped", isNew: true },
  { name: "Radial Chart", href: "/components/radial-chart-card", description: "Rings, gauges, and a stacked half gauge.", tier: "pro", status: "shipped", isNew: true },
  { name: "Line Chart", href: "/components/line-chart-card", description: "Curved or sharp line over a soft area.", tier: "pro", status: "shipped" },
  { name: "Sankey Chart", href: "/components/sankey-chart-card", description: "Flow diagram with tinted links and shares.", tier: "pro", status: "shipped", isNew: true },
  { name: "Scatter Chart", href: "/components/scatter-chart-card", description: "Correlation dots, bubbles when sized.", tier: "pro", status: "shipped", isNew: true },
  { name: "Sleep Score", href: "/components/sleep-score-card", description: "Radial gauge with score breakdown.", tier: "pro", status: "shipped" },
  { name: "Stage Bars", href: "/components/stage-bars-card", description: "Funnel stages as rounded horizontal pills.", tier: "pro", status: "shipped", isNew: true },
  { name: "Steps Chart", href: "/components/steps-card", description: "Daily steps with goal marker.", tier: "pro", status: "shipped" },
];

/**
 * Every template with a docs page, free and Pro. Exported because the
 * /templates collection page (app/(site)/templates/templates.ts) builds on
 * this list, so a template added here shows up on both pages.
 */
export const TEMPLATE_ENTRIES: Entry[] = [
  { name: "Online sessions", href: "/components/online-sessions", description: "Filter devices, inspect sessions and confirm sign-outs.", tier: "pro", status: "shipped", isNew: true },
  { name: "Dictionary management", href: "/components/dictionary-management", description: "Explore dictionary entries and their values side by side.", tier: "pro", status: "shipped", isNew: true },
  { name: "User management", href: "/components/user-management", description: "Review users and roles by department.", tier: "pro", status: "shipped", isNew: true },
  { name: "Department management", href: "/components/department-management", description: "Arrange departments and assign managers.", tier: "pro", status: "shipped", isNew: true },
  { name: "Menu management", href: "/components/menu-management", description: "Organize directories, pages and actions.", tier: "pro", status: "shipped", isNew: true },
  { name: "Role management", href: "/components/role-management", description: "Assign users, menu permissions and data scopes to roles.", tier: "pro", status: "shipped", isNew: true },
  { name: "Extension records", href: "/components/extension-records", description: "Browse extension records and open details in the workspace or a standalone layout.", tier: "pro", status: "shipped", isNew: true },
  { name: "Plugin center", href: "/components/plugin-center", description: "Manage plugin versions and enable plugins for each enterprise.", tier: "pro", status: "shipped", isNew: true },
  { name: "Platform enterprises", href: "/components/platform-enterprises", description: "Create enterprises, assign administrators and issue setup links.", tier: "pro", status: "shipped", isNew: true },
  { name: "Global workspace", href: "/components/global-workspace", description: "Explore five layouts, tabs, favorites and organization switching.", tier: "pro", status: "shipped", isNew: true },
  { name: "Configuration and records", href: "/components/configuration-records", description: "Explore system settings, MCP, identity policies and related records.", tier: "pro", status: "shipped", isNew: true },
  { name: "File management", href: "/components/file-management", description: "Upload, browse, preview and attach files in a local workspace.", tier: "pro", status: "shipped", isNew: true },
  { name: "Data and analytics", href: "/components/data-analytics", description: "Explore login and operation logs through interactive charts.", tier: "pro", status: "shipped", isNew: true },
  { name: "Authentication and security", href: "/components/authentication-security", description: "Try sign-in, password changes, device sessions and secret access.", tier: "pro", status: "shipped", isNew: true },
  { name: "Chat Starter", href: "/components/chat-starter", description: "Free, deployable chat on your own model key.", tier: "free", status: "shipped", isNew: true },
  { name: "Multi-agent Chat", href: "/components/multi-agent-chat", description: "Animated agents, individual and group chat, and a live avatar editor.", tier: "pro", status: "shipped", isNew: true },
  { name: "AI Chat", href: "/components/ai-chat", description: "Full chat app with code panel and composer.", tier: "pro", status: "shipped" },
  { name: "AI Image Generation", href: "/components/ai-image-generation", description: "Prompt thread with generation frame and gallery panel.", tier: "pro", status: "shipped" },
  { name: "AI Profile", href: "/components/ai-profile", description: "Contributions profile with heatmap and charts.", tier: "pro", status: "shipped" },
  { name: "Finance Dashboard", href: "/components/finance-dashboard", description: "Cash-flow sankey, spending rings, and transactions table.", tier: "pro", status: "shipped", isNew: true },
  { name: "Home Dashboard", href: "/components/home-dashboard", description: "KPIs, revenue trend, and customers table.", tier: "pro", status: "shipped" },
  { name: "HR Management", href: "/components/hr-management", description: "Headcount KPIs, hiring pipeline, and employees table.", tier: "pro", status: "shipped", isNew: true },
  { name: "Marketing Dashboard", href: "/components/marketing-dashboard", description: "Acquisition funnel, spend charts, and campaigns table.", tier: "pro", status: "shipped", isNew: true },
  { name: "Medical Profile", href: "/components/medical-profile", description: "Patient overview with health charts.", tier: "pro", status: "shipped" },
  { name: "Places Map Chat", href: "/components/places-map-chat", description: "Assistant chat that answers on a live map, from restaurants to gyms.", tier: "pro", status: "shipped", isNew: true },
  { name: "Project Board", href: "/components/project-board", description: "Kanban workspace with ticket panels, comments, and token charts.", tier: "pro", status: "shipped", isNew: true },
  { name: "Team Settings", href: "/components/team-settings", description: "Members, billing, integrations, and account security pages.", tier: "pro", status: "shipped", isNew: true },
  { name: "Weather Chat", href: "/components/weather-chat", description: "Assistant chat that answers with the weather over a live sky.", tier: "pro", status: "shipped", isNew: true },
];

/** The index lists the settings overview and each of its seven pages. */
export const TEAM_SETTINGS_PAGE_ENTRIES: Entry[] = [
  { name: "Billing Page", href: "/components/billing-page", description: "Plan, usage, payment method, and invoices.", tier: "pro", status: "shipped", isNew: true },
  { name: "Team Members", href: "/components/team-members", description: "Members table with roles, invites, and seats.", tier: "pro", status: "shipped", isNew: true },
  { name: "Company Settings", href: "/components/company-settings", description: "Workspace profile, address, tax ID, and preferences.", tier: "pro", status: "shipped", isNew: true },
  { name: "Integrations Page", href: "/components/integrations-page", description: "App directory, API keys, and webhook endpoints.", tier: "pro", status: "shipped", isNew: true },
  { name: "Notification Settings", href: "/components/notification-settings", description: "Channel matrix, destinations, digest, and quiet hours.", tier: "pro", status: "shipped", isNew: true },
  { name: "Account Settings", href: "/components/account-settings", description: "Profile, password, two-factor, passkeys, and sessions.", tier: "pro", status: "shipped", isNew: true },
  { name: "Support Page", href: "/components/support-page", description: "Support requests, conversations, and system status.", tier: "pro", status: "shipped", isNew: true },
];

/** The Templates section of the index: Team Settings and its seven pages. */
const TEMPLATE_INDEX_ENTRIES: Entry[] = TEMPLATE_ENTRIES.flatMap((entry) =>
  entry.href === "/components/team-settings" ? [entry, ...TEAM_SETTINGS_PAGE_ENTRIES] : [entry],
);

/**
 * `wide` halves the column count: a template card shows a whole app screen,
 * and a Generative UI card is 522 to 699px wide, both unreadable at a third
 * of the width.
 */
const enterprise: Entry[] = [
  { name: "JSON Viewer", href: "/components/json-viewer", description: "Inspect nested JSON and copy the displayed data.", tier: "free", status: "shipped", isNew: true },
  { name: "Log Detail", href: "/components/log-detail", description: "Inspect masked request, response and event metadata.", tier: "free", status: "shipped", isNew: true },
  { name: "Timeline", href: "/components/timeline", description: "Display a sequence of typed events and details.", tier: "free", status: "shipped", isNew: true },
  { name: "Stat Card", href: "/components/stat-card", description: "Display an actionable metric, change and trend.", tier: "free", status: "shipped", isNew: true },
  { name: "Stat Grid", href: "/components/stat-grid", description: "Arrange visible metrics with responsive placeholders.", tier: "free", status: "shipped", isNew: true },
  { name: "Chart Panel", href: "/components/chart-panel", description: "Compose a title, units, date range and chart actions.", tier: "free", status: "shipped", isNew: true },
  { name: "Line Trend", href: "/components/line-chart", description: "Plot series with gaps for missing observations.", tier: "free", status: "shipped", isNew: true },
  { name: "Area Trend", href: "/components/area-chart", description: "Compare intervals across filled series.", tier: "free", status: "shipped", isNew: true },
  { name: "Bar Chart", href: "/components/bar-chart", description: "Group, stack or rotate bars.", tier: "free", status: "shipped", isNew: true },
  { name: "Share Chart", href: "/components/pie-chart", description: "Inspect pie and donut shares with a zero-total fallback.", tier: "free", status: "shipped", isNew: true },
  { name: "Activity Heatmap", href: "/components/heatmap-chart", description: "Separate zero counts from missing time slots.", tier: "free", status: "shipped", isNew: true },
  { name: "Scatter Plot", href: "/components/scatter-chart", description: "Compare coordinates, bubble weights and extrema.", tier: "free", status: "shipped", isNew: true },
  { name: "Flow Diagram", href: "/components/sankey-chart", description: "Trace weighted links by node identity, even with duplicate labels.", tier: "free", status: "shipped", isNew: true },
  { name: "Treemap Chart", href: "/components/treemap-chart", description: "Inspect nested proportions down to small tiles.", tier: "free", status: "shipped", isNew: true },
  { name: "Mixed Chart", href: "/components/mixed-chart", description: "Compare bars and lines with independent scales.", tier: "free", status: "shipped", isNew: true },
  { name: "Data Bar", href: "/components/data-bar", description: "Display a bounded bar with the original numeric value.", tier: "free", status: "shipped", isNew: true },
  { name: "Chart State", href: "/components/chart-state", description: "Handle loading, empty data, retries and chart summaries.", tier: "free", status: "shipped", isNew: true },
  { name: "Upload Queue", href: "/components/upload-queue", description: "Follow individual transfers, cancel them or retry failures.", tier: "free", status: "shipped", isNew: true },
  { name: "File Attachment", href: "/components/file-attachment", description: "Preview, download and remove attached files with confirmation.", tier: "free", status: "shipped", isNew: true },
  { name: "File Type Icon", href: "/components/file-type-icon", description: "Identify common file types and fall back to a generic icon.", tier: "free", status: "shipped", isNew: true },
  { name: "File Name Cell", href: "/components/file-name-cell", description: "Show the filename, size and a preview action.", tier: "free", status: "shipped", isNew: true },
  { name: "File Grid Card", href: "/components/file-grid-card", description: "Select thumbnails and open contextual actions.", tier: "free", status: "shipped", isNew: true },
  { name: "File Browser", href: "/components/file-browser", description: "Navigate folders, search and keep selections across views.", tier: "free", status: "shipped", isNew: true },
  { name: "File Preview", href: "/components/file-preview", description: "Preview supported files and handle failures or expired access.", tier: "free", status: "shipped", isNew: true },
  { name: "Image Viewer", href: "/components/image-viewer", description: "Zoom, rotate and switch between images.", tier: "free", status: "shipped", isNew: true },
  { name: "File Detail", href: "/components/file-detail", description: "Review metadata, related records and available actions.", tier: "free", status: "shipped", isNew: true },
  { name: "Watermark", href: "/components/watermark", description: "Overlay a repeating label without blocking interaction.", tier: "free", status: "shipped", isNew: true },
  { name: "Avatar Cropper", href: "/components/avatar-cropper", description: "Position an image, preview the crop and save a PNG.", tier: "free", status: "shipped", isNew: true },
  { name: "Import Dialog", href: "/components/import-dialog", description: "Download a template, check rows and confirm an import.", tier: "free", status: "shipped", isNew: true },
  { name: "Export Button", href: "/components/export-button", description: "Choose a format, prepare a file and retry failed exports.", tier: "free", status: "shipped", isNew: true },
  { name: "Schema Form", href: "/components/schema-form", description: "Render typed settings, nested fields and custom controls.", tier: "free", status: "shipped", isNew: true },
  { name: "Detail Panel", href: "/components/detail-panel", description: "Group fields in a modal or drawer with loading and retry.", tier: "free", status: "shipped", isNew: true },
  { name: "Entity Reference", href: "/components/entity-reference", description: "Open a record or show restricted access.", tier: "free", status: "shipped", isNew: true },
  { name: "Relation Panel", href: "/components/relation-panel", description: "Load related groups on demand, filter and refresh records.", tier: "free", status: "shipped", isNew: true },
  { name: "Settings Layout", href: "/components/settings-layout", description: "Navigate modules with a compact back action on small screens.", tier: "free", status: "shipped", isNew: true },
  { name: "Settings Section", href: "/components/settings-section", description: "Group settings under a heading with optional actions.", tier: "free", status: "shipped", isNew: true },
  { name: "Setting Row", href: "/components/setting-row", description: "Pair a control with help text or a read-only value.", tier: "free", status: "shipped", isNew: true },
  { name: "Settings Card", href: "/components/settings-card", description: "Show module status and unavailable reasons.", tier: "free", status: "shipped", isNew: true },
  { name: "Policy Editor", href: "/components/policy-editor", description: "Filter conditional policies, override and restore inherited values.", tier: "free", status: "shipped", isNew: true },
  { name: "Version Info", href: "/components/version-info", description: "Present release notes and update status from the host.", tier: "free", status: "shipped", isNew: true },
  { name: "Password Input", href: "/components/password-input", description: "Toggle password visibility and configure autofill.", tier: "free", status: "shipped", isNew: true },
  { name: "Password Strength", href: "/components/password-strength", description: "Show progress against the supplied password rules.", tier: "free", status: "shipped", isNew: true },
  { name: "Sensitive Text", href: "/components/sensitive-text", description: "Request access before revealing masked text.", tier: "free", status: "shipped", isNew: true },
  { name: "Sensitive Input", href: "/components/sensitive-input", description: "Keep, replace or clear a stored value.", tier: "free", status: "shipped", isNew: true },
  { name: "Secret Display", href: "/components/secret-display", description: "Control secret access, copying and cleanup.", tier: "free", status: "shipped", isNew: true },
  { name: "Session Client Tag", href: "/components/session-client-tag", description: "Identify a device, operating system and browser.", tier: "free", status: "shipped", isNew: true },
  { name: "Login Form", href: "/components/login-form", description: "Submit credentials with verification and alternative sign-in methods.", tier: "free", status: "shipped", isNew: true },
  { name: "Captcha Input", href: "/components/captcha-input", description: "Enter a challenge response and refresh expired codes.", tier: "free", status: "shipped", isNew: true },
  { name: "External Login", href: "/components/external-login", description: "Start, cancel or retry an external sign-in request.", tier: "free", status: "shipped", isNew: true },
  { name: "Session Conflict Dialog", href: "/components/session-conflict-dialog", description: "Resolve concurrent sessions with a host-defined policy.", tier: "free", status: "shipped", isNew: true },
  { name: "Session List", href: "/components/session-list", description: "Identify the current device and confirm sign-out.", tier: "free", status: "shipped", isNew: true },
  { name: "Change Password Form", href: "/components/change-password-form", description: "Check password rules and clear fields on success.", tier: "free", status: "shipped", isNew: true },
  { name: "App Shell", href: "/components/app-shell", description: "Compose navigation, header actions and workspace content.", tier: "free", status: "shipped", isNew: true },
  { name: "Workspace Tabs", href: "/components/workspace-tabs", description: "Pin, sort, refresh and close open pages.", tier: "free", status: "shipped", isNew: true },
  { name: "Tab Switcher", href: "/components/tab-switcher", description: "Find and switch between open pages.", tier: "free", status: "shipped", isNew: true },
  { name: "Favorite Menus", href: "/components/favorite-menus", description: "Manage shortcuts, including unavailable pages.", tier: "free", status: "shipped", isNew: true },
  { name: "Organization Switcher", href: "/components/organization-switcher", description: "Switch organizations with loading and error feedback.", tier: "free", status: "shipped", isNew: true },
  { name: "Navigation Progress", href: "/components/navigation-progress", description: "Show the latest navigation request and its outcome.", tier: "free", status: "shipped", isNew: true },
  { name: "Preference Drawer", href: "/components/preference-drawer", description: "Preview, save or reset workspace preferences.", tier: "free", status: "shipped", isNew: true },
  { name: "Lock Screen", href: "/components/lock-screen", description: "Request an unlock check from the host application.", tier: "free", status: "shipped", isNew: true },
  { name: "Transfer List", href: "/components/transfer", description: "Filter and move items between two lists.", tier: "free", status: "shipped", isNew: true },
  { name: "Tree Transfer", href: "/components/tree-transfer", description: "Assign members through a department tree.", tier: "free", status: "shipped", isNew: true },
  { name: "Entity Picker", href: "/components/entity-picker", description: "Map records to keys and custom labels.", tier: "free", status: "shipped", isNew: true },
  { name: "User Picker", href: "/components/user-picker", description: "Search by account, name or department.", tier: "free", status: "shipped", isNew: true },
  { name: "Department Picker", href: "/components/department-picker", description: "Limit selection to allowed department branches.", tier: "free", status: "shipped", isNew: true },
  { name: "Role Picker", href: "/components/role-picker", description: "Choose one or more roles or show read-only assignments.", tier: "free", status: "shipped", isNew: true },
  { name: "Permission Tree", href: "/components/permission-tree", description: "Review menu and button grants without changing inherited paths.", tier: "free", status: "shipped", isNew: true },
  { name: "Permission Picker", href: "/components/permission-picker", description: "Search permission groups and review unavailable actions.", tier: "free", status: "shipped", isNew: true },
  { name: "Data Scope Picker", href: "/components/data-scope-picker", description: "Choose an inherited scope or specific departments.", tier: "free", status: "shipped", isNew: true },
  { name: "User Display", href: "/components/user-display", description: "Show a user with an avatar, account and department.", tier: "free", status: "shipped", isNew: true },
  { name: "User Preview Card", href: "/components/user-preview-card", description: "Preview user details on hover or keyboard focus.", tier: "free", status: "shipped", isNew: true },
  { name: "Tree Table", href: "/components/tree-table", description: "Filter hierarchical rows and control branch expansion.", tier: "free", status: "shipped", isNew: true },
  { name: "Tree Select", href: "/components/tree-select", description: "Search a tree and choose one available node.", tier: "free", status: "shipped", isNew: true },
  { name: "Multi Tree Select", href: "/components/multi-tree-select", description: "Check nodes independently or cascade changes to descendants.", tier: "free", status: "shipped", isNew: true },
  { name: "Async Select", href: "/components/async-select", description: "Search paged results and retain the selected label.", tier: "free", status: "shipped", isNew: true },
  { name: "Icon Picker", href: "/components/icon-picker", description: "Search and preview icons by category.", tier: "free", status: "shipped", isNew: true },
  { name: "Dict Tag", href: "/components/dict-tag", description: "Map typed values to status text, icons and colors.", tier: "free", status: "shipped", isNew: true },
  { name: "Editable Table", href: "/components/editable-table", description: "Validate, save or discard edits to one row.", tier: "free", status: "shipped", isNew: true },
  { name: "Form", href: "/components/form", description: "Track values, validation and submission state.", tier: "free", status: "shipped", isNew: true },
  { name: "Form Field", href: "/components/form-field", description: "Connect labels, hints and errors to an input.", tier: "free", status: "shipped", isNew: true },
  { name: "Form Grid", href: "/components/form-grid", description: "Arrange fields in responsive columns.", tier: "free", status: "shipped", isNew: true },
  { name: "Form Section", href: "/components/form-section", description: "Reveal collapsed sections when a field needs attention.", tier: "free", status: "shipped", isNew: true },
  { name: "Pro Form", href: "/components/pro-form", description: "Load details, link fields and retry failed saves.", tier: "free", status: "shipped", isNew: true },
  { name: "Modal Form", href: "/components/modal-form", description: "Create or edit a record in a resizable dialog.", tier: "free", status: "shipped", isNew: true },
  { name: "Drawer Form", href: "/components/drawer-form", description: "Edit a record with a fixed footer and scrollable fields.", tier: "free", status: "shipped", isNew: true },
  { name: "Form List", href: "/components/form-list", description: "Add and remove rows without moving validation errors.", tier: "free", status: "shipped", isNew: true },
  { name: "Tag Input", href: "/components/tag-input", description: "Enter, paste and remove unique tags.", tier: "free", status: "shipped", isNew: true },
  { name: "Check Card", href: "/components/check-card", description: "Choose one or more cards using the mouse or keyboard.", tier: "free", status: "shipped", isNew: true },
  { name: "Date Time Picker", href: "/components/date-time-picker", description: "Edit a date and time in a named time zone.", tier: "free", status: "shipped", isNew: true },
  { name: "Form Actions", href: "/components/form-actions", description: "Share save, cancel and reset actions across forms.", tier: "free", status: "shipped", isNew: true },
  { name: "Page Container", href: "/components/page-container", description: "Align a page heading, actions and scrollable content.", tier: "free", status: "shipped", isNew: true },
  { name: "Master Detail Layout", href: "/components/master-detail-layout", description: "Switch, fold and restore a list and its details.", tier: "free", status: "shipped", isNew: true },
  { name: "Split Pane", href: "/components/split-pane", description: "Resize adjacent panels by pointer or keyboard.", tier: "free", status: "shipped", isNew: true },
  { name: "Nav List Panel", href: "/components/nav-list-panel", description: "Search, page through and act on a selection list.", tier: "free", status: "shipped", isNew: true },
  { name: "Section Navigation", href: "/components/section-navigation", description: "Follow the current section and jump within a page.", tier: "free", status: "shipped", isNew: true },
  { name: "Pro Table", href: "/components/pro-table", description: "Server pages, column settings, summaries and batch actions.", tier: "free", status: "shipped", isNew: true },
  { name: "Virtual Table", href: "/components/virtual-table", description: "Browse large read-only datasets by keyboard.", tier: "free", status: "shipped", isNew: true },
  { name: "Query Filter", href: "/components/query-filter", description: "Draft, apply and remove search conditions.", tier: "free", status: "shipped", isNew: true },
  { name: "Action Menu", href: "/components/action-menu", description: "Secondary actions and unavailable options.", tier: "free", status: "shipped", isNew: true },
  { name: "Confirm Dialog", href: "/components/confirm-dialog", description: "Confirm asynchronous actions and retry failures.", tier: "free", status: "shipped", isNew: true },
  { name: "Banner", href: "/components/banner", description: "Inline feedback with contextual actions.", tier: "free", status: "shipped", isNew: true },
  { name: "Result", href: "/components/result", description: "Empty, busy, failed and completed states.", tier: "free", status: "shipped", isNew: true },
  { name: "Copy Button", href: "/components/copy-button", description: "Copy a value and report clipboard failures.", tier: "free", status: "shipped", isNew: true },
  { name: "Ellipsis Text", href: "/components/ellipsis-text", description: "Reveal clipped text on focus or hover.", tier: "free", status: "shipped", isNew: true },
  { name: "Status Tag", href: "/components/status-tag", description: "Status labels and collapsing tag groups.", tier: "free", status: "shipped", isNew: true },
  { name: "Descriptions", href: "/components/descriptions", description: "Responsive key-value details and timestamps.", tier: "free", status: "shipped", isNew: true },
];

export const COMPONENT_SECTIONS: { title: string; blurb: string; entries: Entry[]; wide?: boolean }[] = [
  { title: "Enterprise components", blurb: "Reusable controls for management pages.", entries: enterprise },
  { title: "Foundations", blurb: "The tokens everything else is built on.", entries: foundations },
  { title: "Generative UI", blurb: "Answers an assistant draws in the chat.", entries: generativeUi, wide: true },
  { title: "Base", blurb: "The everyday building blocks.", entries: components },
  { title: "Blocks", blurb: "Larger assemblies, ready to drop in.", entries: blocks },
  { title: "Charts", blurb: "Data cards for dashboards.", entries: charts },
  { title: "Templates", blurb: "Complete screens, wired together.", entries: TEMPLATE_INDEX_ENTRIES, wide: true },
];

export const slugOf = (entry: Entry) => entry.href.slice("/components/".length);
export const isGenerative = (entry: Entry) =>
  generativeUi.some(item => entry.href === item.href || entry.href === item.href + "-chat");

export const localEntries = COMPONENT_SECTIONS.flatMap(section =>
  section.entries.filter(entry => entry.status === "shipped" && !isGenerative(entry))
);
