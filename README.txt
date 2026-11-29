ISHAN PORTFOLIO — HIDDEN PROJECT MANAGER

FILES
- index.html
- style.css
- script.js

HOW TO OPEN THE MANAGER
1. Open index.html in your browser (or run the portfolio using your usual local server).
2. In the portfolio's visible terminal, type exactly:

   sudo projects

3. Press Enter. The private Project Manager opens.
4. Choose an existing project to edit, or click + Add new.
5. Fill in the fields and click Save project.
6. Press Esc or click × to close the manager.

WHAT IT CAN DO
- Add projects
- Edit existing project details
- Choose Web app or Mobile category
- Add a live demo URL and GitHub URL
- Delete a project
- Export a JSON backup of your project changes
- Update the portfolio preview immediately

IMPORTANT LIMITATIONS
- Changes are saved in localStorage in the browser where you make them. They do not automatically update your hosted website or other visitors' browsers.
- Use Export backup to keep a copy of your edits.
- The terminal command hides the manager from the normal visitor interface, but this is NOT real authentication. The HTML/JavaScript is client-side and can be inspected by someone with technical knowledge. Do not store secrets or sensitive data here.
- To securely manage projects on a live public website and publish changes for every visitor, the project needs a backend/database and real login authentication.

The original portfolio HTML structure and visual design have been preserved. The manager is an added layer, and the original project cards remain unchanged until you edit them.

ADDING / CHANGING A PROJECT COVER IMAGE
1. Open the admin panel using the terminal command.
2. Select a project or click + Add new.
3. Under Project cover image, click Choose File and select a JPG, PNG, WEBP or GIF (up to 2 MB).
4. Check the preview, then click Save project. The image appears as the project's visual cover.
5. To remove it, click Remove image and then Save project.

The selected image is stored as browser-local data with the project details. It is included in the JSON backup. It is not uploaded to your hosting server.

To customize the admin terminal command in the code, edit PROJECT_ADMIN_COMMAND near the project manager section at the top of that section in script.js. Change that one string only.
