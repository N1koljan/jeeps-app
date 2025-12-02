## 🚀 Running the Application

### Backend Setup (Spring Boot)

1. **Create your local configuration file**

   Create `backend/src/main/resources/application-dev.properties`:
```properties
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
JWT_SECRET=yourSecretKeyMustBeAtLeast32CharactersLongForSecurity
```

2. **Run with Maven Wrapper**

   **Mac/Linux:**
```bash
   cd backend
   chmod +x mvnw  # First time only
   ./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

**Windows:**
```bash
  Command Prompt
   cd backend
   mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=dev
   
  Powershell
   cd backend
   $env:SPRING_PROFILES_ACTIVE="dev"
   ./mvnw spring-boot:run
```

3. **Or configure your IDE**

   **IntelliJ:**
    - Open `BackendApplication.java`
    - Modify Run Configuration
    - Set Active profiles to: `dev`

   **Eclipse/STS:**
    - Run Configurations → Arguments
    - Add: `--spring.profiles.active=dev`

   **VS Code:**
    - Edit `.vscode/launch.json`
    - Add: `"args": "--spring.profiles.active=dev"`

4. **Backend runs on:** `http://localhost:8080`

### Frontend Setup (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:5173`