# CloudCost | Cloud Cost Management Platform

CloudCost is a full-stack web application developed to provide a centralized platform for cloud cost management. The project demonstrates the development and deployment of a web application using modern technologies and cloud infrastructure.

The application is deployed using a combination of **Netlify, AWS EC2, Docker, Amazon CloudFront, and MongoDB Atlas**, demonstrating a practical approach to cloud-based application hosting and infrastructure deployment.

## Live Application

| Component | Platform | Live URL |
|---|---|---|
| Frontend | Netlify | [View Application](https://cloudcost-t2qy.netlify.app/) |
| API Health Check | AWS CloudFront | [Check API Status](https://d2fmy520kif141.cloudfront.net/api/health) |

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| Containerization | Docker |
| Cloud Infrastructure | Amazon EC2 |
| Content Delivery / API Distribution | Amazon CloudFront |
| Frontend Hosting | Netlify |
| Operating System | Ubuntu Linux |
| Version Control | Git, GitHub |

## Infrastructure and Deployment

### Frontend Hosting – Netlify

The React frontend is deployed on Netlify, providing a publicly accessible application endpoint.

### Backend Hosting – AWS EC2

An Ubuntu-based Amazon EC2 instance hosts the backend application. Docker is used to package and run the application in a containerized environment.

### Containerization – Docker

The backend and frontend build process are packaged through a Docker image, providing a consistent deployment environment.

### API Distribution – Amazon CloudFront

Amazon CloudFront is configured as the public API distribution layer, forwarding requests to the EC2 backend origin. HTTPS is enabled for viewer connections.

### Database – MongoDB Atlas

MongoDB Atlas provides the managed cloud database service. The backend connects to the database using environment-based configuration.

## Local Development

### Prerequisites

- Node.js and npm
- Git
- MongoDB Atlas account or an accessible MongoDB instance

### Clone the Repository

```bash
git clone https://github.com/dulani29/cloudcost.git
cd cloudcost
```

### Environment Configuration

Configure the required environment variables in the backend environment file.

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_ORIGIN=http://localhost:5173
```

**Security:** Never commit environment files, database credentials, authentication secrets, or other sensitive configuration to version control.

### Docker Build

Build the application Docker image from the project root:

```bash
docker build -t cloudcost .
```

Refer to the project configuration and package scripts for the appropriate local development and startup commands.

## API Health Verification

The backend exposes a health-check endpoint to verify service availability.

```bash
curl https://d2fmy520kif141.cloudfront.net/api/health
```

Expected response:

```json
{
  "status": "ok",
  "service": "CloudCost API"
}
```

## Security and Configuration

The deployment incorporates the following configuration practices:

- Environment variables for sensitive application settings.
- Restricted inbound access through AWS security group rules.
- HTTPS for public CloudFront viewer connections.
- Centralized API access through the CloudFront distribution.
- External database hosting through MongoDB Atlas.

## Key Technical Skills Demonstrated

- Full-stack application deployment
- AWS EC2 provisioning and configuration
- Linux server administration
- Docker image building and container management
- Amazon CloudFront distribution configuration
- Cloud database integration
- Environment and application configuration
- Git-based source control
- Cloud infrastructure architecture


*Developed as a practical project to explore full-stack development, cloud infrastructure, containerization, and application deployment.*