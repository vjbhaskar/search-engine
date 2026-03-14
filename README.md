# Imago Search

A powerful app designed to search image metadata, allowing users to filter, sort, and search thousands of records with ease.

## Getting Started

To run the app locally using

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

A live version of this app can be accessed at [http://localhost:3000](http://localhost:3000)

## Tech Stack

The app is built using

- Next.js
- Nuqs
- Tailwind CSS
- Shadcn

## How to use the app

Upon visiting the app in the browser, you can view the list of images with their corresponding metadata:

- Use the search bar to search by image ID, photographer, or keywords.
- Use the left sidebar to filter by date range, agency, and license restrictions.
- Share or open the URL in a new tab; your search query is persisted via URL parameters.
- Use the top-right button to view metrics related to search keywords and API response times.

## High Level approach

The problem we are solving is a large set of inconsistent data. From the start, it was clear that once we have the data, we need to preprocess it before it is sent to the client. These are some of the notable ways in which I approached this problem:

- **Data Normalization and Preprocessing**

  The raw data had unstructured strings for dates and additional text in the suchtext field. This data was passed through a preprocessor which helped us obtain consistent, usable data.

- **Search Algorithm**

  Implemented Inverted Indexing, data normalization, and weighted scoring to generate relevant results. Metadata is sanitized via regex (lowercasing, punctuation stripping). Matches are ranked using a scoring system where description matches are prioritized over photographer matches. By mapping tokens to IDs during preprocessing, the system avoids expensive linear scans, yielding faster responses.

- **Url State Management**

  The search query is persisted via the URL.

- **Images**

  Random images from an external service.

- **UI/UX**

  Horizontal cards displaying both image and metadata

- **Observability**

  Shows the most searched words and the average latency of API responses.

## Asumptions & Design Decisions

- **Search Algorithm**

  There are many ways to implement search, but I chose an Inverted Index. A main reason for this was to keep my solution close to the approaches used at Imago. During the interview round with the CTO, we discussed Imago using Elasticsearch, which was a strong factor in using an Inverted Index, as it is the core of Elasticsearch.

- **Url State Management**

  In addition to what was mentioned, I implemented URL sharing so the search query is preserved upon reload or sharing between different stakeholders, which improves the UX.

- **Images**

  Since the sample data did not contain a field for images, I assumed that in production we would have a relation between the metadata and the actual image. I have used a free image generator service that shows random images based on the ID of the bildnummer.

- **UI/UX**

  While initially designing the app, I considered using a table as it's fast and easy to implement. However, during implementation, I decided to prioritize user experience over ease of build, as users want to see an image and its details. Instead of a grid of cards, I took inspiration from established players like Amazon. They have thousands of products, but the design is simple, providing necessary details without overwhelming the screen. I followed the same approach with horizontal cards.

- **Observability**

  I created an endpoint where we can view most searched words and average latency for APIs. The decision to have a separate endpoint allows us to further extend additional metrics parameters, which could be used to create dashboards.

## Use of AI

I have used AI to generate basic scaffolding of the app, to generate regex, unit tests and the UI. I focused on the Business logic and used AI to do the research for me regarding different search algorithms and best practices. Also used AI in the end to polish this document.

## Limitations and scope of improvements

- The dashboard currently uses a fixed pagination size of 12 items per page. While this ensures a consistent layout and predictable performance, it lacks user-level control over items per page. In a production environment, I would implement a 'Results Per Page' selector to allow users to toggle between grid and list views with varying densities.

- The current search implementation relies on exact token matching. Because the Inverted Index is built on full-word tokens.
