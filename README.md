# project-repository-agile-3

An Airline Booking System . This system is designed to supports customers, staff, management and  admin

## Screenshots

### Login / Role Selection
![Home Page](frontend/public/assets/homepage.png)
![Sign In Selection](frontend\public\assets/log-in.png)

### Customer Dashboard
![Customer Dashboard](frontend/public/assets/customer.png)

### Admin Dashboard
![Admin Dashboard](frontend/public/assets/admin.png)

### Crew Dashboard
![Crw Dashboard](frontend/public/assets/crew.png)

## Technologies Used

- Angular 
- Firebase 


- node -v    v20.17.0
- npm -v      10.8.2


## Installation & Setup
1. Clone the repository
    - git clone <your-repo-url>
    - cd project-repository-team-2

2. Install dependencies
    - cd frontend
    - npm install
3. Configure Firebase

    - Create a .env file in the root directory:

    REACT_APP_FIREBASE_API_KEY=your_api_key
    REACT_APP_FIREBASE_AUTH_DOMAIN=your_auth_domain
    REACT_APP_FIREBASE_PROJECT_ID=your_project_id
    REACT_APP_FIREBASE_STORAGE_BUCKET=your_storage_bucket
    REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
    REACT_APP_FIREBASE_APP_ID=your_app_id

    - !!! Do NOT commit your .env file.

4. Start development server
- ng serve 

## Features

- Admin Dashboard
- Crew Dashboard
- Customer Dashboard
- Employee Time 
- Role Selection


 With this code, you will need to run <b>npm install</b> in the <b>/frontend</b> directory. To download the dependencies.
 
 With this code, you will need to run <b>ng serve</b> in the <b>/frontend</b> directory.To run the code





# Client

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.20.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
