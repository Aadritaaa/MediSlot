# Reflection Essay: Learning Swagger/OpenAPI

## Why I chose Swagger
When I started building MediSlot, I didn't think much about documentation. I just kept adding routes for patients, doctors, appointments and billing. But by the third or fourth module, I had a problem. I couldn't remember what each endpoint expected anymore. Every time I wanted to test something by hand, I opened the route file and read through the code again just to find the right field names. That got old very fast.

I considered two options: Swagger and Postman. I had used Postman a little before, so it felt like the easy choice. But a Postman collection lives outside the code, and I knew myself well enough to know I would forget to update it. With swagger-jsdoc, the documentation sits right above each route as a comment, so when I change a route, the docs are right there in front of me. The "Try it out" button in Swagger UI was a big bonus too. I could test the API from the browser, and it's much easier to show in a demo. So I went with Swagger.

## What went wrong
Honestly, my first mistake was a silly one. For a while I thought Swagger and OpenAPI were two separate tools, and I wasted time reading about both. It took me longer than I'd like to admit to understand that OpenAPI is the specification and Swagger is just the set of tools built around it.

The part that frustrated me most was writing YAML inside JSDoc comments. One wrong indent and the whole spec broke, usually without any clear error. At one point `/api-docs` opened but showed "No operations defined in spec," and I had no idea why. Eventually I found that the file path in my swagger-jsdoc config was wrong, so it wasn't reading any of my comments at all. After that, I started testing small pieces in the Swagger Editor before adding them to the project, which saved me a lot of time.

I also noticed I was copying the same Patient object into almost every route. When I learned about `components` and `$ref`, I cleaned that up. It made me realise that "don't repeat yourself" applies to documentation too.

The last challenge was testing. I didn't know you could test documentation at all. In the end I wrote a simple Jest test that builds the spec and checks that every API path is included. Now if I add a route and forget to document it, CI catches it.

## How useful my resources were
The official OpenAPI documentation was accurate, but it was too long and heavy to learn from at the start. I used it more like a dictionary, looking things up when I got stuck. The swagger-jsdoc README on GitHub helped me the most in practice, because it showed exactly how to plug everything into Express. YouTube tutorials gave me a quick overview, but a few of them used the older Swagger 2.0 format, and that confused me until I noticed the difference. I also used an AI assistant to draft some annotations. It was quick, but it sometimes added fields that didn't exist in my routes, so I couldn't just trust it and had to check its output against my code and tests. No single resource was enough. What worked was mixing them: a video for the basics, the README for setup, and the official docs when something broke.

## What I want to learn next
Next, I want to learn Docker. When I deployed the live demo, I saw how much depends on the environment: the Node version, the environment variables, where the database file lives. "It works on my machine" stopped being a joke. My plan: in the first week I'll learn the basics with a small practice app. In the second week I'll try to containerize MediSlot and keep the SQLite file in a volume. In the third week I want to run my tests inside a container in GitHub Actions, and in the fourth week I'll deploy that version and compare it with my current setup.

The biggest lesson from this project is that I only really learned Swagger once I used it on my own project and broke things along the way. I want to learn Docker the same way.
