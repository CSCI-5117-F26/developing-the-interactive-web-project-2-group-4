
# Module 2 Group Assignment

CSCI 5117, Fall 2026, [assignment description](https://canvas.umn.edu/courses/579310/pages/project-2)

## App Info:

* Team Name: Brain Underflow
* App Name: yes, Chef!
* App Link: https://developing-the-interactive-web-proj-omega.vercel.app/home

### Students

* Ashmitha Ashokkumar, ashok058@umn.edu
* Hui Qin Rochelle Kwang, kwang008@umn.edu
* Jyothsna Mysore Santhosh Kumar, ms000001@umn.edu
* Mohith Siva Sai Bayana, bayan009@umn.edu

## Key Features

**Describe the most challenging features you implemented
(one sentence per bullet, maximum 4 bullets):**

* Photo-to-recipe import: the user uploads or takes a photo of a recipe, the browser shrinks it, and Gemini turns it into structured JSON, which is checked before it is saved as a new recipe or variation.
* The Kitchen workspace uses Gemini to rewrite a recipe from the user's settings, and also suggests ingredient swaps with recalculated amounts instead of assuming a 1:1 swap.
* Recipe versioning: each recipe holds several variations that the user can create, import, edit, delete and mark as "best".
* Ranked search across the user's own and posted recipes, matching titles, names, cuisine and course and scoring results by match quality and likes.

Which (if any) device integration(s) does your app support?

* Camera: the "Take photo" option opens the device's rear camera so the user can photograph a recipe card or cookbook page and import it directly.

Which (if any) progressive web app feature(s) does your app support?

* The app has no web app manifest or service worker, so it can't be installed and doesn't work offline. It does show a notice when the connection drops.



## Mockup images

### 1. Logged out Landing Page
   <img width="1021" height="620" alt="image" src="https://github.com/user-attachments/assets/6bf1d82a-834e-4100-b541-df8325f117b9" />
This is the Landing page of our application when the user is logged-out. User needs to login to use the application.

### 2. Recipe Tracker
  <img width="1015" height="618" alt="image" src="https://github.com/user-attachments/assets/09af3a56-3219-4f62-a738-a5b04278ad17" />
  This is the landing page after login. User can select one of these cards to continue using the application.

### 3. My Recipe
<img width="1020" height="621" alt="image" src="https://github.com/user-attachments/assets/00a6325a-01d7-4c33-85e0-1c7ea15ec582" />
This page lists all the recipes created by the user. They can manually create a recipe or upload an image to create a recipe. Each item is editable.

### 4. Versions of a Recipe
<img width="1017" height="615" alt="image" src="https://github.com/user-attachments/assets/932d35d1-0f28-4f92-ad81-7903eada655d" />
This page lists the different variations of a recipe. User can create a new variation or edit and existig one. They can manually create a version or upload an image to create a version.

### 5. Recipe Page
<img width="1017" height="616" alt="image" src="https://github.com/user-attachments/assets/fb231f11-9ea6-435d-a331-05104367f9af" />
This is the recipe page. Three tabs are available which displays ingredients, preparations and steps. Tags are availabe to denote the cuisine, type of course and preparation time. Users can save, cancel and delete these versions.

### 6. My Favorites 
<img width="1019" height="618" alt="image" src="https://github.com/user-attachments/assets/1333342a-1910-435c-adaa-6dca59b26ba7" />
My Favorites page shows all the recipes the user has liked. Upon clicking the heart icon, the recipe is removed from My Favorites page. User can click on any recipe to view the full details as shown below:
<img width="1017" height="616" alt="image" src="https://github.com/user-attachments/assets/b0cc16bd-01b4-406b-ab82-625a9cb9dd13" />

### 7. Try Later
<img width="1020" height="617" alt="image" src="https://github.com/user-attachments/assets/77fb1cf9-8bb4-4330-a2db-7af328286b01" />
Users can add recipes that they want to try later. If they want to remove the recipe from this page, they can do so by selecting the remove option. User can click on any recipe to view the full details as shown below:
<img width="1017" height="620" alt="image" src="https://github.com/user-attachments/assets/872e52fa-e468-4d9b-8e1d-6e06eb77a495" />

### 8. Kitchen
<img width="1015" height="621" alt="image" src="https://github.com/user-attachments/assets/ea20f6cd-1a1b-4ad4-adf9-f8cb08ad835a" />
The kitchen page is for the user to build a new recipe they want to try from scratch. They can import an existing recipe and make amends to it or create a new recipe manually. They can adjust the taste, servings and nutritional value accordingly. Assistance to the users will be provided based on these parameters to help them create the recipe. 
<img width="1020" height="616" alt="image" src="https://github.com/user-attachments/assets/25d56c7d-92e4-465a-906b-a7c487b4afd5" />

### 9. Explore
<img width="914" height="557" alt="image" src="https://github.com/user-attachments/assets/af50d071-88d7-4883-802f-145716367bf0" />
This page allows the user to view recipes from other users, they can add these recipes to 'My Favorites' or 'Try Later'. User can click on any recipe to view the full details as shown below:
<img width="1015" height="614" alt="image" src="https://github.com/user-attachments/assets/4a6c1e23-a6c5-4278-9e6d-48b50e17c96d" />

### 10. Search 
<img width="920" height="556" alt="image" src="https://github.com/user-attachments/assets/267bbd15-dae6-4ede-bc68-da10c70c9f2c" />
Users can search a recipe. Search results are displayed and they can click on any recipe to view the full details as shown below:
<img width="916" height="555" alt="image" src="https://github.com/user-attachments/assets/05167c7b-375b-483a-88ab-45d1e4613829" />


## Testing Notes

**Is there anything special we need to know in order to effectively test your app? (optional):**

* ...



## Screenshots of Site

<!-- In the GitHub editor, replace each image comment with the corresponding screenshot by dragging the image into the editor. Keep the caption below it. -->

### 1. Welcome

<!-- Insert Welcome screenshot here -->
<img width="1710" height="982" alt="Screenshot 2026-12-23 at 1 47 59 PM" src="https://github.com/user-attachments/assets/1357f2ac-600a-48a1-b240-b7a2f84f1480" />


Sign in to Yes, Chef!

### 2. Onboarding

<!-- Insert Onboarding screenshot here -->

Set up your profile before you start cooking.

### 3. Home

<!-- Insert Home screenshot here -->

See your cooking activity at a glance.

### 4. My Recipes

<!-- Insert My Recipes screenshot here -->

Browse your personal recipe collection.

### 5. New Recipe

<!-- Insert New Recipe screenshot here -->

Add a recipe to your collection.

### 6. Recipe Details

<!-- Insert Recipe Details screenshot here -->

Compare the versions of a recipe.

### 7. Recipe Version

<!-- Insert Recipe Version screenshot here -->

Review the ingredients and steps for one version.

### 8. Kitchen

<!-- Insert Kitchen screenshot here -->

Choose a recipe to work on or start from scratch.

### 9. Kitchen Editor

<!-- Insert Kitchen Editor screenshot here -->

Adjust ingredients and instructions for a recipe version.

### 10. Explore

<!-- Insert Explore screenshot here -->

Browse recipes shared by other cooks.

### 11. Shared Recipe

<!-- Insert Shared Recipe screenshot here -->

View a shared recipe and save it for later.

### 12. Search

<!-- Insert Search screenshot here -->

Find recipes that match your search.

### 13. My Favorites

<!-- Insert My Favorites screenshot here -->

Revisit recipes you’ve liked.

### 14. Try Later

<!-- Insert Try Later screenshot here -->

Keep track of recipes you want to try.

### 15. Profile

<!-- Insert Profile screenshot here -->

View and update your profile.

## External Dependencies

**Document integrations with 3rd Party code or services here.
Please do not document required libraries (e.g., VUE, Firebase, vuefire).**

* Library or service name: description of use
* ...

**If there's anything else you would like to disclose about how your project
relied on external code, expertise, or anything else, please disclose that
here:**

...
