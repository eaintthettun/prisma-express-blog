const express=require('express');
const app=express();
const path=require('path');
const dotenv=require('dotenv');
const session=require('express-session');
const expressLayouts=require('express-ejs-layouts');
const {PrismaClient}=require("@prisma/client");
const prisma = new PrismaClient();
const authRoutes=require('./routes/authRoutes');
const postRoutes=require('./routes/postsRoutes');
const commentRoutes=require('./routes/commentRoutes');
const topicRoutes=require('./routes/topicRoutes');
const auth=require('./middleware/authMiddleware');
const { fi } = require('@faker-js/faker');
const multer = require('multer'); //for file upload,use this package
const flash = require('connect-flash');
const PrismaSessionStore=require('./utils/PrismaSessionStore.js')

dotenv.config();
app.set('view engine','ejs');
app.set('views',path.join(__dirname,"views")); 
app.use(express.json());
app.use(expressLayouts); 
app.set('layout', 'layout'); // Specify your default layout file (e.g., views/layout.ejs)
app.use(express.urlencoded({extended:true}));
app.use(express.static('public')); //D:\JavaScript online class workspace\prisma-express-blog\public
app.use(
  session({
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: false,
    store: new PrismaSessionStore(prisma, {
      ttl: 14 * 24 * 60 * 60, // 14 days
    }),
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 14,
    },
  })
);

//flash middleware
app.use(flash());

//declare getReadTime in app.js and store it in middleware(res.locals)
function getReadTime(text) {
    const wordsPerMinute = 200; // average reading speed
    const words = text.trim().split(/\s+/).length;
    const minutes = Math.ceil(words / wordsPerMinute);
    return `${minutes} min read`;
}


app.use(async(req,res,next)=>{
    // Make flash messages available in all EJS templates
    res.locals.successMessage = req.flash('success');
    res.locals.errorMessage = req.flash('error');
    
    res.locals.getReadTime=getReadTime; //to use getReadTime globally across EJS templates
    if (!req.session.likedPosts) {
        req.session.likedPosts = []; // store post IDs liked but not saved yet
    }
    res.locals.userId=req.session.userId; //important session key
    // Make selectedCategory and categories available to all views
    res.locals.selectedCategory = req.query.categoryId || "";
    res.locals.categories = await prisma.category.findMany({
        include:{
            _count:{
                select:{
                    posts:true,
                } //get no. of posts related with that category
            }
        }
    });

    if (req.session.userId) {
        try {
            const user = await prisma.user.findUnique({
                where: { id: req.session.userId },
                include:{
                    followers:{
                        select:{
                            followerId:true,
                        }
                    }
                },
            });
            res.locals.currentUser = user;
        } catch (error) {
            console.error("Error fetching user for header:", error);
            res.locals.currentUser = null; // Ensure it's null on error too
        }
    } else {
        res.locals.currentUser = null; // No user logged in
    }
    next();
});

app.use('/auth',authRoutes);
app.use('/posts',postRoutes); //only write posts when only login
app.use('/comments',commentRoutes);
app.use('/topics',topicRoutes);

// Fetch the location list server-side so the browser does not need
// cross-origin access to countriesnow.space.
app.get('/api/locations/countries', async (req, res) => {
    try {
        const response = await fetch('https://countriesnow.space/api/v0.1/countries');
        if (!response.ok) {
            return res.status(502).json({ error: 'Could not load countries right now.' });
        }

        const result = await response.json();
        return res.json(result);
    } catch (error) {
        console.error('Failed to fetch countries:', error);
        return res.status(502).json({ error: 'Could not load countries right now.' });
    }
});

app.get('/', async (req, res) => {
    const featuredPost = await prisma.post.findFirst(
        {
            where: { featured: true },
            orderBy: { createdAt: 'desc' },
            include: {
                author: {
                    include: {
                        followers: {
                            select: {
                                followerId: true, //to check if you are following this user or not
                            }
                        }
                    }
                },
                likes: {
                    select: {
                        authorId: true,
                    }
                },
                // You might also need categories if displayed on the card
                category: {
                    select: {
                        name: true,
                        slug: true,
                    }
                }
            },
        }
    );

    const recentPosts = await prisma.post.findMany({
        where: featuredPost ? { id: { not: featuredPost.id } } : undefined,
        orderBy:
            { createdAt: 'desc' },
        take: 2,
        include: {
            author: {
                include: {
                    followers: {
                        select: {
                            followerId: true, //to check if you are following this user or not
                        }
                    }
                }
            },
            likes: {
                select: {
                    authorId: true,
                }
            },
            // You might also need categories if displayed on the card
            category: {
                select: {
                    name: true,
                    slug: true,
                }
            }
        },
    });

    let featuredPostWithLikeInfo = null;

    //if the user like featuredpost,likedByUser=true,heart fill
    // else likedByUser=false, heart no fill then send it to UI to check condition
    if (featuredPost) {
        featuredPostWithLikeInfo = {
            ...featuredPost,
            likedByUser: res.locals.currentUser
                ? featuredPost.likes.some(like => like.authorId === req.session.userId)
                : false,
        };
    }

    let recentPostsWithLikeInfo = null;

    //if the user like recentPosts,likedByUser=true,heart fill
    // else likedByUser=false, heart no fill then send it to UI to check condition
    if (recentPosts) {
        recentPostsWithLikeInfo = recentPosts.map(post => ({
            ...post,
            likedByUser: res.locals.currentUser
                ? post.likes.some(like => like.authorId === req.session.userId)
                : false,
        }));
    }

    res.render('index', {
        currentUser: res.locals.currentUser,
        featuredPost: featuredPostWithLikeInfo,
        recentPosts: recentPostsWithLikeInfo,
        getReadTime: res.locals.getReadTime
    });
});


  
const PORT=process.env.PORT || 5800;
app.listen(PORT,()=>console.log(`Server running on port http://localhost:${PORT}`));

