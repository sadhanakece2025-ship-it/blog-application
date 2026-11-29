const API_URL = "http://localhost:3001";

// LOGIN FORM
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value;
        const password = document.getElementById("loginPassword").value;

        try {
            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            document.getElementById("loginMessage").innerText = data.message;
        } catch (error) {
            document.getElementById("loginMessage").innerText = "Server connection failed.";
        }
    });
}

// REGISTER FORM
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = document.getElementById("registerName").value;
        const email = document.getElementById("registerEmail").value;
        const password = document.getElementById("registerPassword").value;

        try {
            const response = await fetch(`${API_URL}/api/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();
            document.getElementById("registerMessage").innerText = data.message;
        } catch (error) {
            document.getElementById("registerMessage").innerText = "Server connection failed.";
        }
    });
}

// CREATE BLOG FORM
const createBlogForm = document.getElementById("createBlogForm");

if (createBlogForm) {
    createBlogForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const title = document.getElementById("blogTitle").value;
        const content = document.getElementById("blogContent").value;
        const author = document.getElementById("blogAuthor").value;

        try {
            const response = await fetch(`${API_URL}/api/blogs/create`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, content, author })
            });

            const data = await response.json();

            document.getElementById("blogMessage").innerText = data.message;

            if (response.ok) {
                createBlogForm.reset();
            }
        } catch (error) {
            document.getElementById("blogMessage").innerText = "Server connection failed.";
        }
    });
}

// DISPLAY BLOG POSTS ON DASHBOARD
const postsContainer = document.getElementById("postsContainer");

async function loadBlogs() {
    if (!postsContainer) return;

    try {
        const response = await fetch(`${API_URL}/api/blogs`);
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to load blogs");
        }

        postsContainer.innerHTML = "";

        if (!data.blogs || data.blogs.length === 0) {
            postsContainer.innerHTML = "<p>No blog posts yet.</p>";
            return;
        }

        data.blogs.forEach(post => {
            const article = document.createElement("article");

            const heading = document.createElement("h3");
            heading.textContent = post.title;

            const paragraph = document.createElement("p");
            paragraph.textContent = post.content;

            const author = document.createElement("p");
            author.textContent = "Author: " + post.author;

            const link = document.createElement("a");
            link.href = `blog-details.html?id=${encodeURIComponent(post._id)}`;
            link.textContent = "View Details";

            // EDIT BUTTON
            const editButton = document.createElement("button");
            editButton.textContent = "Edit";

            editButton.addEventListener("click", async function() {
                const newTitle = prompt("Enter new blog title:", post.title);

                if (newTitle === null) return;

                const newContent = prompt("Enter new blog content:", post.content);

                if (newContent === null) return;

                if (!newTitle.trim() || !newContent.trim()) {
                    alert("Title and content cannot be empty.");
                    return;
                }

                try {
                    const response = await fetch(`${API_URL}/api/blogs/${post._id}`, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            title: newTitle,
                            content: newContent,
                            author: post.author
                        })
                    });

                    const result = await response.json();

                    if (!response.ok) {
                        throw new Error(result.message);
                    }

                    alert("Blog updated successfully!");
                    loadBlogs();
                } catch (error) {
                    alert("Update failed: " + error.message);
                }
            });

            // DELETE BUTTON
            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", async function() {
                const confirmDelete = confirm("Are you sure you want to delete this blog?");

                if (!confirmDelete) return;

                try {
                    const response = await fetch(`${API_URL}/api/blogs/${post._id}`, {
                        method: "DELETE"
                    });

                    const result = await response.json();

                    if (!response.ok) {
                        throw new Error(result.message);
                    }

                    alert("Blog deleted successfully!");
                    loadBlogs();
                } catch (error) {
                    alert("Delete failed: " + error.message);
                }
            });

            article.appendChild(heading);
            article.appendChild(paragraph);
            article.appendChild(author);
            article.appendChild(link);
            article.appendChild(document.createElement("br"));
            article.appendChild(editButton);
            article.appendChild(deleteButton);

            postsContainer.appendChild(article);
        });

    } catch (error) {
        console.error("Dashboard Error:", error);
        postsContainer.innerText = "Could not load blogs.";
    }
}

loadBlogs();