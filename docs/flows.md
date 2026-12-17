# Screen and interaction inventory

Inspected 17 December 2026 in the Assignment page, using the Layers and Properties panels. IDs below are frame labels. Arrows, section captions and layout rectangles are excluded. The transitions are a proposed implementation based on labels and visible connectors. They have not been exercised in a running prototype.

## 01 — Creator Registration & Login

| Frame | Visible states | Interaction to test |
| --- | --- | --- |
| Landing Page — Lo-Fi (Dummy) | Placeholder page | Open the sign-in overlay. Preserve the underlying layout. |
| 3a ACC-001 | Email default, filled, invalid email | Toggle to phone, validate email, branch to existing or new account. Google and Apple buttons are visible. |
| 3a ACC-001a | Phone default and filled | Toggle back to email or continue to verification. This is a desktop phone-number form. |
| 3b ACC-001 | Existing account, filled, incorrect password | Allow retry and password recovery. |
| 3b-recovery-1 and 2 ACC-006 | Reset request, check inbox | Submit request and follow the resend link back to the request state. |
| 3c ACC-001 | New account, filled, weak password | Let the user correct a weak password before continuing. |
| 3e ACC-004 | OTP default, filled, incorrect code | Support paste, correction and retry. Confirm code length against the frame. |
| 3f PRO-001 and PRO-002 | Profile completion variants, filled, username taken | Handle unavailable username and preserve edits during avatar changes. Compare both variants before assigning a success path. |
| 3f avatar | After upload, invalid file (two layers with the same label), upload failed during crop | Inspect both invalid-file variants separately. Test cancel, retry and successful crop. |
| 3g | Your Website, Preview + Customize, New | Show the post-profile preview. Verify the extent of customization before adding editor behavior. |

Use the full label as a reference key. ACC-001 alone identifies multiple frames. No dedicated 3d screen was identified.

## Bookings

| ID | Figma state | Interaction or check |
| --- | --- | --- |
| C0 (alt) | First-time intro | Hero and Get started action |
| C1 | Calls landing, Fans | Review requests, upcoming calls, summary cards and availability entry |
| C23 | Fan request details | Open and dismiss the side panel |
| C36 | Decline fan | Confirm or cancel in the modal |
| C32 | After decline | Reflect Priya's refund consistently in the demo data |
| C5 | Availability & pricing, Availability tab | View the weekly schedule |
| C25 | Add hours | Edit an additional interval inline |
| C26 | Copy hours | Select destination days in the popover |
| C26b | Copy again | Handle days that already match without duplicating intervals |
| C27 | Add unavailable days | Open date modal and apply or cancel exceptions |
| C40 | Saving | Prevent duplicate submissions |
| C40b | Changes saved | Show toast and clear the dirty state |
| C41 | Unsaved changes | Guard navigation away from edits |
| C42 | Switching tab with unsaved changes | Preserve intended tab when resolving the dialog |
| C48 | Join window open | Test at ten minutes before start |
| C49 | Upcoming call more menu | Open and dismiss without joining |
| C50 | Call has started | Show Join now |
| C51 | Upcoming notification | Show ten-minute alert across pages |
| C51b | Started notification | Replace the upcoming alert at start time |

Keep the call clock controllable in tests. Check immediately before and at each threshold. Separate schedule drafts from saved data so canceling a dialog cannot lose edits.

## Scope decisions to revisit

- Treat filled states, errors, overlays and notifications as component states. Avoid separate pages for each frame.
- A pricing tab label alone does not define pricing rules. No additional pricing workflow was confirmed.
- No service contracts, test credentials or delivery providers were supplied. Document any simulated login, OTP, email, refund or call behavior before release.
- The low-fidelity landing page is context for authentication. Confirm links between the website preview and bookings before inventing a transition.
