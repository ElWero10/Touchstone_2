// Roles for volunteer interest tracker

const VOLUNTEER_ROLES = [
    {
        id: "ambassador",
        title: "Evenets & Adoption Ambassadors",
        category: "events",
        commitment: "Weekends (3-4 hrs)",
        summary: "Greet guests, share information about animals, and help with adoption process."
    },
    {
        id: "driver",
        title: "Transport and Supply Drivers",
        category: "logistics",
        commitment: "Flexible / As needed",
        summary: "Help move animals to vet appointments and deliver donated food."
    },
    {
        id: "outreach",
        title: "Administrative & Outreach Helpers",
        category: "admin",
        commitment: "Weekdays or remote",
        summary: "Assist with inquiries, general planning, and community events."
    },
    {
        id: "foster-support",
        title: "Foster Home Check In Helpers",
        category: "foster",
        commitment: "1-2x per month",
        summary: "Check in on new foster homes and offer support"
    }
];

const STORAGE_KEYS = {
    savedRoles: "tcar_saved_roles",
    roleFilter: "tcar_role_filter",
    formDraft: "tcar_inquiry_draft"
};

const appState = {
    savedRoleIds: [],
    activeCategory: "all"
}