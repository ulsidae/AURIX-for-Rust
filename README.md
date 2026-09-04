# AURIX for Rust

<img src="https://github.com/ulsidae/AURIX-for-Rust/blob/main/docs/img.jpg" height="400"/>

> **Privacy-first AI Productivity Coach powered by Local LLMs**

🔗[Test Video](https://www.youtube.com/watch?v=6a1gXIvMklw)  | 🌐 [Korean Version (한국어판)](https://github.com/ulsidae/AURIX-for-Rust/blob/main/docs/kr.md)

AURIX is a **local AI-powered productivity management system** designed to help users improve their productivity.

It originally started as a Todo application for personal use and has since evolved into a productivity tool that aims to combine **personalized AI features** with productivity management.

The current release of **AURIX for Rust** is an **Alpha / Prototype version** developed as part of the project's research and preparation for commercialization.

> ⚠️ **This is currently an Alpha version.**
>
> While it is functional, it has not yet undergone sufficient performance testing or stabilization to be considered production-ready.
> It is currently released for research documentation, prototype demonstrations, and early feedback.

---

## Table of Contents

| Title                                                | Description                                                                     |
| :--------------------------------------------------- | :------------------------------------------------------------------------------ |
| [1. What is AURIX?](#0)                              | The origins of AURIX and how the project has evolved                            |
| [2. Why Turn AURIX Into a Business?](#1)             | Why AURIX is being developed into a real product and startup                    |
| [3. Why AURIX for Rust?](#2)                         | Why AURIX was redesigned and rebuilt with Rust instead of C++                   |
| [4. Alpha Version & Product Version](#3)             | The product strategy, including a free basic version and paid extended services |
| [5. For Those Who Want to Try the Alpha Version](#4) | The purpose of the current Alpha version and things to keep in mind             |

---

<h2 id="0">1. What is AURIX?</h2>

AURIX originally started as a **Todo application for personal use**.

At first, I built a simple Todo CRUD application and shared it with people around me to gather feedback.

However, after hearing from people who actually used it, I began to feel that simply recording and completing tasks was not enough to meaningfully support a user's productivity.

This led me to change the direction of the project:

> **Instead of building another Todo application, let's build a tool that can actively support the user's productivity.**

Based on this idea, I began developing a productivity tool that combines **personalized features and AI**.

The name AURIX comes from the project's original motto:

> **Automated User Reflection for Intelligent eXperience**

The core goals of AURIX are:

* Productivity management
* Personalized user experience
* Local LLM-based AI
* Privacy protection
* AI-assisted productivity support

In other words, AURIX aims to go beyond being a simple Todo application and become a **personal AI productivity tool that actively supports the way users work and manage their time**.

---

<h2 id="1">2. Why Turn AURIX Into a Business?</h2>

As I continued developing AURIX, I encountered one practical limitation.

The biggest issue was that **the range of users and feedback I could reach was limited**.

Sharing the project with people around me made it difficult to continuously gather feedback from a diverse range of users. It was also difficult to determine how much potential the idea behind AURIX actually had in the market.

Rather than leaving AURIX as a personal research project, I began considering the possibility of developing it into a real product.

> **"What if I actually turned this into a business?"**

AURIX is currently being developed as a startup-oriented prototype. I am preparing the project for future startup-related competitions and activities, where the prototype can be used to present the concept, receive feedback, and explore its potential as a real product.

The current AURIX for Rust is a **prototype developed as part of this ongoing research and commercialization process**.

---

<h2 id="2">3. Why AURIX for Rust?</h2>

The initial version of AURIX was developed using **C++**.

C++ was useful for researching low-level system control and implementing a local AI productivity tool. However, as the project grew, I found that maintaining the existing architecture was becoming increasingly difficult.

Rather than continuing to modify the existing codebase, I decided that it would be more effective to redesign the project from the ground up.

> **Wouldn't it be better to redesign the architecture from scratch?**

With that decision, I began rebuilding AURIX using Rust.

Therefore, AURIX for Rust is not simply a language migration.

It represents a **new stage of AURIX**, redesigned and rebuilt based on the research, experience, and lessons learned from the previous project.

The previous C++ project is preserved as a research and development record.

### Previous Research

**AURIX — C++ Prototype**: https://github.com/ulsidae/AURIX

---

<h2 id="3">4. Alpha Version & Product Version</h2>

The current release of AURIX for Rust is an **Alpha / Prototype version**.

It is currently being released for the following purposes:

* Publishing the project's research progress
* Validating technical feasibility
* Demonstrating the prototype
* Collecting early user feedback
* Maintaining a research record for future product development

Because of this, the current Alpha version and the future product version may differ significantly in terms of features and internal architecture.

### Alpha Version

This is the version currently available on GitHub.

* Intended for research and demonstration
* Not sufficiently optimized
* Features and internal architecture may change
* Testing is still limited
* Not intended for production use

### Product Version

This is the version being developed for actual everyday use.

* Improved stability
* Performance optimization
* Improved user experience
* Expanded functionality
* Enhanced testing and validation
* Advanced personalized AI features

### Business Direction

AURIX's **core productivity features will be available for free**.

At the same time, I plan to develop an **extended version with personalized AI features** as a separate paid service.

For example, the extended service may provide personalized AI features based on user behavior and productivity patterns, along with individualized productivity management and feedback.

The paid extended version is currently **being prepared for commercialization** and is intended to be offered as an actual service after further development and market validation.

The target structure is as follows:

| Category         | Direction                                                        |
| :--------------- | :--------------------------------------------------------------- |
| **Basic**        | A basic productivity tool provided free of charge                |
| **AI / Premium** | A paid service providing personalized AI and additional features |
| **Current**      | Alpha prototype and commercialization preparation                |

---

<h2 id="4">5. For Those Who Want to Try the Alpha Version</h2>

If you would still like to try the current Alpha version, you are more than welcome to do so.

However, please keep in mind that the current version is **a prototype for research and demonstration rather than a finished product**.

This version was released for prototype demonstrations, documenting the project's research progress, and preparing AURIX for future startup-related competitions and activities.

Performance testing has so far been conducted only in limited local environments, and sufficient CI and production-level testing have not yet been implemented.

Therefore, rather than using the current version as an everyday productivity management tool, I recommend trying it simply to see how far AURIX has come:

> **"I want to see how far AURIX has come."**

A more stable and usable version will be developed over time, with improvements to stability, performance, and overall product quality.

---

## Future Plans

AURIX aims to evolve from its current prototype into a fully usable product.

The planned development directions include:

* Improve stability and code quality
* Optimize performance
* Implement testing and CI
* Improve user experience
* Improve Local LLM integration
* Enhance personalized AI features
* Enhance productivity analysis and feedback
* Establish a product-level deployment environment
* Expand commercialization and services

Ultimately, AURIX aims to be more than just a Todo application.

> **A personal AI productivity tool that understands the user's productivity and provides the help they need.**

That is the product AURIX is building.

---

## Open Source & Licensing

AURIX values the open-source ecosystem and believes in sharing its development process.

Therefore, the source code of AURIX for Rust is released under the **Apache License 2.0**.

You may use and modify the code in accordance with the terms of the Apache License 2.0.

Please make sure to:

* Comply with the terms of the Apache License 2.0
* Preserve applicable copyright and license notices
* Preserve the NOTICE file when required
* Review the license requirements when modifying or redistributing the code

### Code ≠ Business Idea

The **license of AURIX's source code and the business ideas and service design behind AURIX are separate matters**.

The source code may be used under the Apache License 2.0. However, this does not mean that AURIX's business model, product planning, service design, or future business strategy are being released as open source.

In short:

> The source code is open source under Apache 2.0.
> **This does not imply that AURIX's future commercial services, product strategy, branding, or business operations are open source.**

---

## License

AURIX for Rust is licensed under the **Apache License 2.0**.

Please see the `LICENSE` file for more information.

---

## ⚠️ Project Status

**Current Status: Alpha / Prototype**

The code in this repository is currently part of an ongoing development and research process, and its architecture and features may change without notice.

The currently released code is not the final product. Rather,

> **It is a record of the process through which the product is being built.**

AURIX is not intended to stop at this prototype. The goal is to continue developing it into a product that people can actually use.
