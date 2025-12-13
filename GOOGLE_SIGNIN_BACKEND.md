# Backend Integration for Google Sign-In

## Required Package

```bash
npm install google-auth-library
```

## NestJS Implementation

```typescript
// auth/auth.controller.ts
import { Controller, Post, Body } from "@nestjs/common";
import { AuthService } from "./auth.service";

@Controller("auth")
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post("google")
  async googleLogin(
    @Body()
    body: {
      idToken: string;
      email: string;
      name: string;
      photo?: string;
    }
  ) {
    return this.authService.googleLogin(body);
  }
}

// auth/auth.service.ts
import { Injectable, UnauthorizedException } from "@nestjs/common";
import { OAuth2Client } from "google-auth-library";
import { JwtService } from "@nestjs/jwt";
import { UsersService } from "../users/users.service";

@Injectable()
export class AuthService {
  private googleClient: OAuth2Client;

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService
  ) {
    this.googleClient = new OAuth2Client(
      process.env.GOOGLE_CLIENT_ID // Your Web Client ID
    );
  }

  async googleLogin(data: {
    idToken: string;
    email: string;
    name: string;
    photo?: string;
  }) {
    try {
      // 1. Verify Google ID token
      const ticket = await this.googleClient.verifyIdToken({
        idToken: data.idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });

      const payload = ticket.getPayload();

      if (!payload || payload.email !== data.email) {
        throw new UnauthorizedException("Invalid Google token");
      }

      // 2. Find or create user
      let user = await this.usersService.findByEmail(data.email);

      if (!user) {
        // Create new user from Google account
        const [firstName, lastName] = data.name.split(" ");
        user = await this.usersService.create({
          email: data.email,
          firstName: firstName || data.name,
          lastName: lastName || "",
          avatar: data.photo,
          emailVerified: true, // Google accounts are verified
          authProvider: "google",
          password: null, // No password for Google users
          role: "driver", // Or determine based on your logic
        });
      }

      // 3. Generate JWT tokens
      const accessToken = this.generateAccessToken(user);
      const refreshToken = this.generateRefreshToken(user);

      // 4. Save refresh token
      await this.usersService.updateRefreshToken(user.id, refreshToken);

      return {
        success: true,
        data: {
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            avatar: user.avatar,
            phone: user.phone,
            isActive: user.isActive,
            emailVerified: user.emailVerified,
          },
          tokens: {
            accessToken,
            refreshToken,
          },
        },
      };
    } catch (error) {
      console.error("Google authentication error:", error);
      throw new UnauthorizedException("Google authentication failed");
    }
  }

  private generateAccessToken(user: any): string {
    return this.jwtService.sign(
      {
        sub: user.id,
        email: user.email,
        role: user.role,
      },
      {
        secret: process.env.JWT_SECRET,
        expiresIn: "15m",
      }
    );
  }

  private generateRefreshToken(user: any): string {
    return this.jwtService.sign(
      {
        sub: user.id,
        type: "refresh",
      },
      {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: "7d",
      }
    );
  }
}
```

## Express.js Implementation

```javascript
// routes/auth.js
const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");

router.post("/google", authController.googleLogin);

module.exports = router;

// controllers/authController.js
const { OAuth2Client } = require("google-auth-library");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

exports.googleLogin = async (req, res) => {
  const { idToken, email, name, photo } = req.body;

  try {
    // 1. Verify Google ID token
    const ticket = await googleClient.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();

    if (!payload || payload.email !== email) {
      return res.status(401).json({
        success: false,
        message: "Invalid Google token",
      });
    }

    // 2. Find or create user
    let user = await User.findOne({ email });

    if (!user) {
      // Create new user from Google account
      const [firstName, lastName] = name.split(" ");
      user = await User.create({
        email,
        firstName: firstName || name,
        lastName: lastName || "",
        avatar: photo,
        emailVerified: true,
        authProvider: "google",
        role: "driver", // Or determine based on your logic
      });
    }

    // 3. Generate JWT tokens
    const accessToken = jwt.sign(
      {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "15m" }
    );

    const refreshToken = jwt.sign(
      {
        id: user._id,
        type: "refresh",
      },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: "7d" }
    );

    // 4. Save refresh token
    user.refreshToken = refreshToken;
    await user.save();

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          avatar: user.avatar,
          phone: user.phone,
          emailVerified: user.emailVerified,
        },
        tokens: {
          accessToken,
          refreshToken,
        },
      },
    });
  } catch (error) {
    console.error("Google authentication error:", error);
    res.status(500).json({
      success: false,
      message: "Google authentication failed",
    });
  }
};
```

## Environment Variables

Add to your backend `.env`:

```bash
# Google OAuth
GOOGLE_CLIENT_ID=YOUR_WEB_CLIENT_ID.apps.googleusercontent.com

# JWT Secrets
JWT_SECRET=your_jwt_secret_here
JWT_REFRESH_SECRET=your_refresh_secret_here
```

## Database Schema Update

Add `authProvider` field to User model:

```typescript
// User entity/schema
{
  email: string;
  firstName: string;
  lastName: string;
  password?: string; // Optional - null for Google users
  avatar?: string;
  emailVerified: boolean;
  authProvider: 'local' | 'google' | 'facebook'; // Add this
  role: 'driver' | 'delivery_company' | 'buyer' | 'seller';
  // ... other fields
}
```

## Testing

```bash
# Test Google login endpoint
curl -X POST http://localhost:3002/api/v1/auth/google \
  -H "Content-Type: application/json" \
  -d '{
    "idToken": "google_id_token_here",
    "email": "user@gmail.com",
    "name": "John Doe",
    "photo": "https://lh3.googleusercontent.com/..."
  }'
```

## Security Notes

1. **Always verify the Google ID token** - Don't trust the frontend
2. **Check token audience** - Must match your Google Client ID
3. **Token expires** - Google tokens expire after 1 hour
4. **Use HTTPS** - In production, always use HTTPS
5. **Rate limiting** - Add rate limiting to auth endpoints

## Common Issues

**Problem**: "Token used too early"
**Solution**: Check server time is synchronized (NTP)

**Problem**: "Invalid audience"
**Solution**: Use Web Client ID, not Android/iOS Client ID

**Problem**: "Token has expired"
**Solution**: Frontend should send fresh token each time
