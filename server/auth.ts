import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as FacebookStrategy } from 'passport-facebook';
import session from 'express-session';
import connectPg from 'connect-pg-simple';
import { db } from './db';
import { users } from '@shared/schema';
import { eq, or } from 'drizzle-orm';
import type { Express } from 'express';
import { verifyToken } from './jwt-utils';

// Configure session store
export function configureSession() {
  try {
    const PgSession = connectPg(session);
    const sessionStore = new PgSession({
      conString: process.env.DATABASE_URL,
      createTableIfMissing: true,
      tableName: 'sessions',
      ttl: 30 * 24 * 60 * 60, // 30 days in seconds
      disableTouch: false,
    });

    // Add error handling for session store
    sessionStore.on('error', (err) => {
      console.error('Session store error:', err);
    });

    sessionStore.on('connect', () => {
      console.log('Session store connected to database');
    });

    return session({
      secret: process.env.SESSION_SECRET!,
      store: sessionStore,
      resave: false,
      saveUninitialized: false,
      name: 'connect.sid',
      cookie: {
        secure: false, // Set to true in production with HTTPS
        httpOnly: true,
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        sameSite: 'lax',
      },
    });
  } catch (error) {
    console.error('Session configuration error:', error);
    
    // Fallback to memory store if PostgreSQL session store fails
    console.log('Falling back to memory session store');
    return session({
      secret: process.env.SESSION_SECRET!,
      resave: false,
      saveUninitialized: false,
      name: 'connect.sid',
      cookie: {
        secure: false,
        httpOnly: true,
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        sameSite: 'lax',
      },
    });
  }
}

// Configure Passport strategies
export function configurePassport() {
  // Google OAuth Strategy - only configure if credentials are available
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(new GoogleStrategy({
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: process.env.GOOGLE_CALLBACK_URL || "http://127.0.0.1:5000/api/auth/google/callback"
    }, async (accessToken, refreshToken, profile, done) => {
    try {
      console.log('Google OAuth callback started for user:', profile.id);
      
      // Check if user exists with Google ID
      let [user] = await db
        .select()
        .from(users)
        .where(eq(users.googleId, profile.id));

      if (!user) {
        console.log('User not found by Google ID, checking by email:', profile.emails?.[0]?.value);
        // Check if user exists with same email
        [user] = await db
          .select()
          .from(users)
          .where(eq(users.email, profile.emails?.[0]?.value || ''));

        if (user) {
          console.log('Found existing user by email, updating with Google ID');
          // Update existing user with Google ID
          [user] = await db
            .update(users)
            .set({
              googleId: profile.id,
              provider: 'google',
              providerId: profile.id,
              profileImage: profile.photos?.[0]?.value || user.profileImage,
              lastLogin: new Date(),
              updatedAt: new Date(),
            })
            .where(eq(users.id, user.id))
            .returning();
        } else {
          console.log('Creating new user from Google profile');
          // Create new user
          [user] = await db
            .insert(users)
            .values({
              name: profile.displayName || profile.name?.givenName + ' ' + profile.name?.familyName || 'Google User',
              email: profile.emails?.[0]?.value || '',
              googleId: profile.id,
              provider: 'google',
              providerId: profile.id,
              profileImage: profile.photos?.[0]?.value,
              emailVerified: true,
              lastLogin: new Date(),
            })
            .returning();
        }
      } else {
        console.log('Found existing user by Google ID, updating last login');
        // Update last login
        [user] = await db
          .update(users)
          .set({
            lastLogin: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(users.id, user.id))
          .returning();
      }

      console.log('Google OAuth completed successfully for user:', user.id);
      return done(null, user);
    } catch (error) {
      console.error('Google OAuth error:', error);
      return done(error, false);
    }
  }));
  }

  // Facebook OAuth Strategy - only configure if credentials are available
  if (process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET) {
    passport.use(new FacebookStrategy({
    clientID: process.env.FACEBOOK_APP_ID!,
    clientSecret: process.env.FACEBOOK_APP_SECRET!,
    callbackURL: "/api/auth/facebook/callback",
    profileFields: ['id', 'emails', 'name', 'picture.type(large)']
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      // Check if user exists with Facebook ID
      let [user] = await db
        .select()
        .from(users)
        .where(eq(users.facebookId, profile.id));

      if (!user) {
        // Check if user exists with same email
        const email = profile.emails?.[0]?.value;
        if (email) {
          [user] = await db
            .select()
            .from(users)
            .where(eq(users.email, email));

          if (user) {
            // Update existing user with Facebook ID
            [user] = await db
              .update(users)
              .set({
                facebookId: profile.id,
                provider: 'facebook',
                providerId: profile.id,
                profileImage: profile.photos?.[0]?.value || user.profileImage,
                lastLogin: new Date(),
                updatedAt: new Date(),
              })
              .where(eq(users.id, user.id))
              .returning();
          }
        }

        if (!user) {
          // Create new user
          [user] = await db
            .insert(users)
            .values({
              name: profile.displayName || `${profile.name?.givenName} ${profile.name?.familyName}` || 'Facebook User',
              email: email || '',
              facebookId: profile.id,
              provider: 'facebook',
              providerId: profile.id,
              profileImage: profile.photos?.[0]?.value,
              emailVerified: true,
              lastLogin: new Date(),
            })
            .returning();
        }
      } else {
        // Update last login
        [user] = await db
          .update(users)
          .set({
            lastLogin: new Date(),
            updatedAt: new Date(),
          })
          .where(eq(users.id, user.id))
          .returning();
      }

      return done(null, user);
    } catch (error) {
      console.error('Facebook OAuth error:', error);
      return done(error, false);
    }
  }));
  }

  // Serialize/deserialize user for sessions
  passport.serializeUser((user: any, done) => {
    console.log('Serializing user:', user.id);
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      console.log('Deserializing user ID:', id);
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.id, id));
      
      if (!user) {
        console.log('User not found during deserialization:', id);
        return done(null, false);
      }
      
      console.log('User deserialized successfully:', user.id);
      done(null, user);
    } catch (error) {
      console.error('Deserialization error:', error);
      done(error, null);
    }
  });
}

// Setup authentication middleware
export function setupAuth(app: Express) {
  // Trust proxy for secure cookies
  app.set('trust proxy', 1);
  
  // Configure session with PostgreSQL store
  app.use(configureSession());
  
  // Initialize Passport
  app.use(passport.initialize());
  app.use(passport.session());
  
  // Configure strategies
  configurePassport();
  
  // Authentication routes
  
  // Google OAuth routes
  app.get('/api/auth/google',
    passport.authenticate('google', { scope: ['profile', 'email'] })
  );
  
  app.get('/api/auth/google/callback',
    (req, res, next) => {
      passport.authenticate('google', { failureRedirect: '/login?error=google_auth_failed' }, (err, user, info) => {
        if (err) {
          console.error('Google OAuth callback error:', err);
          return res.redirect('/login?error=auth_error');
        }
        if (!user) {
          console.error('Google OAuth no user returned:', info);
          return res.redirect('/login?error=no_user');
        }
        req.logIn(user, (loginErr) => {
          if (loginErr) {
            console.error('Login error after Google OAuth:', loginErr);
            return res.redirect('/login?error=login_failed');
          }
          // Successful authentication
          res.redirect('/?login=success');
        });
      })(req, res, next);
    }
  );
  
  // Facebook OAuth routes
  app.get('/api/auth/facebook',
    passport.authenticate('facebook', { scope: ['email'] })
  );
  
  app.get('/api/auth/facebook/callback',
    passport.authenticate('facebook', { failureRedirect: '/login?error=facebook_auth_failed' }),
    (req, res) => {
      // Successful authentication
      res.redirect('/?login=success');
    }
  );
  
  // Check authentication status (supports both JWT and session auth)
  app.get('/api/auth/user', async (req, res) => {
    try {
      // First check for JWT token in Authorization header
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        const payload = verifyToken(token);
        
        if (payload) {
          // Get full user data from database
          try {
            const [user] = await db
              .select()
              .from(users)
              .where(eq(users.id, payload.user_id))
              .limit(1);
              
            if (user) {
              return res.json({
                success: true,
                user: user,
                isAuthenticated: true
              });
            }
          } catch (dbError) {
            console.error('Error fetching user from database:', dbError);
          }
        }
      }
      
      // Fallback to session-based authentication
      if (req.isAuthenticated() && req.user) {
        res.json({ 
          success: true, 
          user: req.user,
          isAuthenticated: true 
        });
      } else {
        res.json({ 
          success: false, 
          user: null,
          isAuthenticated: false 
        });
      }
    } catch (error) {
      console.error('Auth status check error:', error);
      res.json({ 
        success: false, 
        user: null,
        isAuthenticated: false 
      });
    }
  });

  // Logout route
  app.post('/api/auth/logout', (req, res) => {
    req.logout((err) => {
      if (err) {
        console.error('Logout error:', err);
        return res.status(500).json({ success: false, message: 'Logout failed' });
      }
      req.session.destroy((sessionErr) => {
        if (sessionErr) {
          console.error('Session destroy error:', sessionErr);
          return res.status(500).json({ success: false, message: 'Session cleanup failed' });
        }
        res.clearCookie('connect.sid'); // Clear the session cookie
        res.json({ success: true, message: 'Logged out successfully' });
      });
    });
  });

  // Test route for debugging
  app.get('/api/auth/test', (req, res) => {
    res.json({
      success: true,
      message: 'Auth routes working',
      session: {
        hasSession: !!req.session,
        sessionId: req.sessionID,
        isAuthenticated: req.isAuthenticated ? req.isAuthenticated() : false,
        user: req.user ? { id: (req.user as any).id, name: (req.user as any).name } : null
      },
      environment: {
        hasGoogleCredentials: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
        hasDatabaseUrl: !!process.env.DATABASE_URL,
        hasSessionSecret: !!process.env.SESSION_SECRET,
        googleCallbackUrl: process.env.GOOGLE_CALLBACK_URL || "http://127.0.0.1:5000/api/auth/google/callback"
      }
    });
  });

  // OAuth configuration info endpoint
  app.get('/api/auth/config', (req, res) => {
    res.json({
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID,
        callbackUrl: process.env.GOOGLE_CALLBACK_URL || "http://127.0.0.1:5000/api/auth/google/callback",
        configured: !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
      },
      facebook: {
        appId: process.env.FACEBOOK_APP_ID,
        callbackUrl: "/api/auth/facebook/callback",
        configured: !!(process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET)
      }
    });
  });
  
  // Logout
  app.post('/api/auth/logout', (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ success: false, message: 'Logout failed' });
      }
      req.session.destroy((err) => {
        if (err) {
          return res.status(500).json({ success: false, message: 'Session destruction failed' });
        }
        res.clearCookie('connect.sid');
        res.json({ success: true, message: 'Logged out successfully' });
      });
    });
  });
}

// Middleware to check if user is authenticated
export const requireAuth = (req: any, res: any, next: any) => {
  if (req.isAuthenticated()) {
    return next();
  }
  res.status(401).json({ success: false, message: 'Authentication required' });
};

// Middleware to get user from session (optional auth)
export const optionalAuth = (req: any, res: any, next: any) => {
  // Always continue, but req.user will be available if authenticated
  next();
};