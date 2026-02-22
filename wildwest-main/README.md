# wildwest
Get docker
----------
Update system
sudo apt update
sudo apt upgrade -y

Install required packages
sudo apt-get install ca-certificates curl

Set up keyrings directory
sudo install -m 0755 -d /etc/apt/keyrings

Add dockers GPG key
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc

Add a docker repository
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu \
  $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" | \
  sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

Update
sudo apt update

Install Docker
sudo apt install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

Start Docker
sudo systemctl start docker
sudo systemctl enable docker

Add user to docker:
sudo usermod -aG docker $USER

Run Docker
----------

Build container for it to run on
docker compose build

Run the container
docker compose up

run container longer
docker compose up -d

Go to website
-------------
http://161.35.181.172/

Type or something
-----------------

Set up Nginx Proxy manager

put this into docker-compose.yml 

services:
  # Node.js Express application
  backend-nodejs:
    build: ./backend
    container_name: backend-nodejs
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - PORT=3000
    networks:
      - app-network

  # Nginx Proxy Manager
  nginx-proxy-manager:
    image: 'jc21/nginx-proxy-manager:latest'
    container_name: nginx-proxy-manager
    restart: unless-stopped
    ports:
      - '80:80'      # HTTP traffic
      - '443:443'    # HTTPS traffic
      - '5001:81'    # Admin web interface, pick an unusual port for security
    volumes: # place to store all the data that we need persistant and external
      - ./nginx/data:/data
      - ./nginx/letsencrypt:/etc/letsencrypt
    networks:
      - app-network

networks:
  app-network:
    driver: bridge

now start your service with 
docker compose up -d

got to your url and add :5001
http://gavinpierce.com:5001

create an admin account

click on ssl certificates
press add ssl certificate
select "lets encrypt" as certificate type
choose "request a new SSL Certificate with Let's Encrypt"

In the certificate creation form, you'll need to enter:
Domain Names: Enter your domain name (e.g., example.com). If you want to include both www and non-www versions, you can add multiple domains: example.com, www.example.com. Hit "enter" to actually add in the domain name once you're done typing (don't click off of it). Clicking off the textbox will reset it.

Click "Save" to request the certificate

Once the certificate is successfully created, you'll see it listed in the SSL Certificates tab. The certificate will show:

Your domain name(s)
The expiration date (Let's Encrypt certificates are valid for 90 days and renew automatically)
The certificate status

Click on the "Hosts" tab in the top navigation
Click on "Proxy Hosts"
Click the "Add Proxy Host" button

In the "Details" tab of the proxy host configuration, you'll need to enter:

Domain Names: Enter your domain name (the same one you used for the SSL certificate). For example: example.com or www.example.com. You can add multiple domains separated by commas if needed.

Scheme: Select http (not https). This is the protocol your Node.js container uses internally. Nginx Proxy Manager will handle the HTTPS encryption between the client and the proxy, then forward requests to your container over HTTP.

Forward Hostname / IP: Enter your Node.js container name (not the domain name!). This is the container_name you specified in your docker-compose.yml file. For example, if your container is named backend-nodejs, enter backend-nodejs.

Forward Port: Enter the port your Node.js server is listening on. This is typically 3000 (or whatever port you configured in your Node.js application's PORT environment variable).

While configuring the proxy host, you'll see several security and feature options. Two important ones to enable are:

Block Common Exploits: This option enables nginx's built-in protection against common web exploits and attacks. It includes:

Protection against SQL injection attempts
Protection against cross-site scripting (XSS) attacks
Protection against common HTTP request smuggling attacks
Blocking of suspicious user agents and request patterns
Websocket Support: Enable this if your application uses WebSockets (real-time bidirectional communication). Even if you're not currently using WebSockets, enabling this option won't hurt and will allow you to add WebSocket functionality later without reconfiguring the proxy. WebSockets are commonly used for:

Real-time chat applications
Live notifications
Real-time data updates
Interactive applications that need persistent connections
Make sure both of these options are checked (enabled) for better security and functionality.

Step 8: Adding SSL to Your Proxy Host
After configuring the basic proxy details, you need to add the SSL certificate you created earlier.

Click on the "SSL" tab in the proxy host configuration popup
Under "SSL Certificate", select the certificate you created in Step 4 from the dropdown menu
Enable "Force SSL": This option automatically redirects all HTTP traffic to HTTPS. When enabled, if someone tries to access your site using http://example.com, they'll be automatically redirected to https://example.com. This ensures all traffic to your site is encrypted.

Click "Save" to complete the proxy host configuration

After saving, you'll be returned to the Proxy Hosts dashboard. You should now see your proxy host listed with:

Your domain name
The forwarding destination (your container name and port)
The SSL certificate status
Whether SSL is forced

now test if it works

go to your url and you should see it running on https

-----------------

# database schema: 
    users (
    id INTEGER PRIMARY KEY AUTOINCREMENT, auto incrementing Id for every user

    username TEXT UNIQUE NOT NULL, unique username for each user used for logging in

    password_hash TEXT NOT NULL, the hashed password that will be matched to the user

    email TEXT UNIQUE NOT NULL, unique email test attached to user

    display_name TEXT NOT NULL, what name is displayed

    name_color TEXT DEFAULT '#000000', what color they want their name to be when making comments

    last_login DATETIME DEFAULT CURRENT_TIMESTAMP, what time they last logged in

    created_at DATETIME DEFAULT CURRENT_TIMESTAMP when the account was made
  )


    comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT, autoincrememnting id for every comment

    name_color TEXT DEFAULT '#000000', color of the users name on comments

    title TEXT NOT NULL, title of comment

    author TEXT NOT NULL, which user wrote the comment

    author_display TEXT NOT NULL, what name will be displayed on the comment

    content TEXT NOT NULL, what is in the comment 

    date DATETIME DEFAULT CURRENT_TIMESTAMP when it was made
  )


  CREATE TABLE IF NOT EXISTS sessions (
    sid TEXT PRIMARY KEY, session Id to find who is on

    sess TEXT NOT NULL, session

    expire INTEGER NOT NULL when the cookie expires
  )

    login_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, auto icrementing number for each time they try to log in

    ip_address TEXT NOT NULL, Ip adress of who is logging in

    username TEXT NOT NULL, username of who is logging in

    attempt_time DATETIME DEFAULT CURRENT_TIMESTAMP, when they attempted to log in

    success INTEGER DEFAULT 0 if they succeedded or not
  )

-------------

# environmental variables and configiration

ports:
      - '80:80'      # HTTP traffic
      - '443:443'    # HTTPS traffic
      - '5001:81'    # Admin web interface, pick an unusual port for security
    volumes: # place to store all the data that we need persistant and external

session_secret: 
"scooby"

paths
app.set('views', path.join(__dirname, 'views'));
hbs.registerPartials(path.join(__dirname, 'views', 'partials'));

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes)

structure
wildwest/
  dockercompose.yml
  nginx/
  node-js/
    database.js
    databases/
      myapp.db
    Dockerfile
    modules/
      auth-middleware.js
      email-server.js
      email.js
      error-handler.js
      login-tracker.js
      password-utils.js
      sqlite-session-store.js
    node_modules/
    package_lock.json
    package.json
    public/
      style.css
    routes/
      auth.js
      users.js
    server.js
    views/
      comments.hbs
      error.hbs
      logged-out.hbs
      login.hbs
      logout.hbs
      main.hbs
      newcomment.hbs
      partials/
        footer.hba
        navbar.hbs
      profile.hbs
      register.hbs
      user-profile.hbs
  node_modules/
  package_lock.json
  package.json
  readme.md

must install express express-server better-sqlite3 argon2

------------

# security features

hashing password with argon2
only stores hashed version of password

prevents too many login attempts if user fails log in 5 times they become timed out

---------------


