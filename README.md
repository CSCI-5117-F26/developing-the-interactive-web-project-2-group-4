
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

Photo import and Kitchen suggestions require an internet connection and may take a few seconds. The suggested changes can vary between requests.

## Screenshots of Site

### 1. Welcome
<img width="1710" height="982" alt="Screenshot 2026-12-23 at 1 47 59 PM" src="https://github.com/user-attachments/assets/1357f2ac-600a-48a1-b240-b7a2f84f1480" />

Sign in page

### 2. Onboarding

<img width="1710" height="982" alt="Screenshot 2026-12-23 at 1 57 23 PM" src="https://github.com/user-attachments/assets/5f22d543-8751-49c3-bb53-4c55e2caefeb" />
Setting up the profile

### 3. Home

<img width="1710" height="982" alt="Screenshot 2026-12-23 at 1 43 15 PM" src="https://github.com/user-attachments/assets/ea08f5f4-4413-415a-a59f-92895f2a9b62" />
Home Page of our website

### 4. My Recipes

<img width="1710" height="982" alt="Screenshot 2026-12-23 at 1 51 31 PM" src="https://github.com/user-attachments/assets/0a6c4e40-2d5e-4f80-8240-b485ef3ad77f" />

My recipes page

### 5. New Recipe
<img width="1710" height="982" alt="Screenshot 2026-12-23 at 1 56 38 PM" src="https://github.com/user-attachments/assets/9fcbf71f-9c6a-4e39-a70c-46815eeaab3a" />


Add a new recipe.

### 6. Recipe variations

<img width="1710" height="982" alt="Screenshot 2026-12-23 at 1 51 37 PM" src="https://github.com/user-attachments/assets/6ea6c037-4da5-4ada-a747-170eed6cb0d1" />

Different variations of a recipe



### 7. Recipe page

<img width="1710" height="982" alt="Screenshot 2026-12-23 at 1 51 45 PM" src="https://github.com/user-attachments/assets/55912f43-0ef2-4bae-97dc-c780a159bf24" />
This is the recipe page

### 8. Kitchen

<img width="1710" height="982" alt="Screenshot 2026-12-23 at 1 52 18 PM" src="https://github.com/user-attachments/assets/d6d85180-c589-462c-9319-47ce9016677b" />

This is the kitchen where you can play around with your recipe

### 10. Explore

<img width="1710" height="982" alt="Screenshot 2026-12-23 at 1 52 26 PM" src="https://github.com/user-attachments/assets/371f8ffb-5f57-408c-9a0b-81b36b6b1d2a" />


Browse recipes shared by other cooks.


### 13. My Favorites

<img width="1710" height="982" alt="Screenshot 2026-12-23 at 1 51 52 PM" src="https://github.com/user-attachments/assets/34e83f84-a514-4bf5-a510-ee5e9b17d007" />


Revisit recipes you’ve liked.

### 14. Try Later
<img width="1710" height="982" alt="Screenshot 2026-12-23 at 1 51 58 PM" src="https://github.com/user-attachments/assets/be50ded6-5c89-462b-962e-503602a86495" />


Keep track of recipes you want to try.

### 15. Profile

<img width="1710" height="982" alt="Screenshot 2026-12-23 at 1 56 46 PM" src="https://github.com/user-attachments/assets/7720d4c7-10f3-4f2c-938d-7f0183f98c41" />


View and update your profile.

## External Dependencies

* **Google Gemini** (`@google/genai`) extracts ingredients and instructions from recipe photos. Kitchen also uses it to adjust recipes and suggest ingredient substitutions with updated quantities.
* **Cloudflare R2** stores recipe and profile photos. The server uploads and retrieves images through R2’s S3-compatible API using `@aws-sdk/client-s3`.
