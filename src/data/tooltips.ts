/**
 * Every tooltip's wording, in one place.
 *
 * These were literals inside components, which meant changing a sentence
 * required finding the JSX that held it. Editing this file is the whole job.
 */
export const tooltips = {
  /** Green padlock beside a private project's title. */
  privateProject: {
    title: 'This is a private Project',
    body: 'Github Repo/ Code is not available for this project',
  },
  /** Yellow mark beside a project still under development. */
  underDevelopment: {
    title: 'Live demo might not work properly',
    body: 'Check GitHub for code and setup instructions',
  },
  /** QR toggle on the avatar. */
  showQrCode: 'Show QR code',
  showPhoto: 'Show photo',
};
