// Browser-public settings only. Keep this file free of secret or service-role keys.
// Nexus production authentication remains disabled until an approved dedicated backend
// and authorization / RLS policies have been verified.
const nexusPublicConfig = Object.freeze({
  supabaseUrl: '',
  supabasePublishableKey: ''
});
window.NEXUS_CONFIG = nexusPublicConfig;
window.COLLECTIVE_CONFIG = nexusPublicConfig; // compatibility with the existing app adapter
