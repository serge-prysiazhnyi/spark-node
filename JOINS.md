## The Core Mental Model: Think About What You KEEP

The key insight: **JOINs are about which rows you KEEP from each table.**

Two tables example:

```
members                 loans
┌────┬───────┐         ┌────┬───────────┬─────────┐
│ id │ name  │         │ id │ member_id │ book_id │
├────┼───────┤         ├────┼───────────┼─────────┤
│ 1  │ Alice │         │ 1  │ 1         │ 101     │
│ 2  │ Bob   │         │ 2  │ 1         │ 102     │
│ 3  │ Carol │         │ 3  │ 2         │ 103     │
└────┴───────┘         └────┴───────────┴─────────┘
```

## The 4 Main JOINs (Easy Mental Model)

### 1. INNER JOIN = "Only Matches"

Keep rows that have a match in **BOTH** tables.

```
SELECT members.name, loans.book_id
FROM members
INNER JOIN loans ON members.id = loans.member_id;
```

**Result:**

```
Alice  | 101
Alice  | 102
Bob    | 103
```

Mental model: "Show me only members **WHO HAVE** loans"

### 2. LEFT JOIN = "Keep All From Left"

Keep ALL rows from the left table, match from right where possible.

```
SELECT members.name, loans.book_id
FROM members
LEFT JOIN loans ON members.id = loans.member_id;
```

**Result:**

```
Alice  | 101
Alice  | 102
Bob    | 103
Carol  | NULL    ← Carol kept even though no match!
```

Mental model: "Show me **ALL** members, and their loans if they have any"

### 3. RIGHT JOIN = "Keep All From Right"

Keep ALL rows from the right table, match from left where possible.

```
SELECT members.name, loans.book_id
FROM members
RIGHT JOIN loans ON members.id = loans.member_id;
```

**Result:**

```
Alice  | 101
Alice  | 102
Bob    | 103
```

Mental model: "Show me ALL loans, and the member info if available"

Note: RIGHT JOIN is rarely used - just flip the tables and use LEFT JOIN instead!

### 4. FULL OUTER JOIN = "Keep Everything"

Keep ALL rows from BOTH tables, match where possible.

```
SELECT members.name, loans.book_id
FROM members
FULL OUTER JOIN loans ON members.id = loans.member_id;
```

**Result:**

```
Alice  | 101
Alice  | 102
Bob    | 103
Carol  | NULL    ← Member with no loans
```

**Mental model:** "Show me everything - all members AND all loans"

- Every member appears
- Every loan appears
- NULLs fill in missing matches

## Simple Decision Tree

Ask yourself: **"What do I want to keep?"**

1. Only rows that match on both sides? → `INNER JOIN`
2. Everything from the left table? → `LEFT JOIN`
3. Everything from the right table? → `RIGHT JOIN`
4. Everything from both tables? → `FULL OUTER JOIN`

## The 90% Rule

In real work:

- **INNER JOIN**: ~70% of the time
- **LEFT JOIN**: ~25% of the time
- **RIGHT JOIN**: ~1% (just flip tables and use LEFT)
- **FULL OUTER JOIN**: ~4% (rare, special cases)

### Memory Trick

**LEFT JOIN = "Left table is the BOSS"**

- Boss (left table) always shows up
- Subordinates (right table) might be missing

**INNER JOIN = "Both must show up to the meeting"**

- If either is missing, no meeting happens

# Syntax

## The Mental Model: "Connect the Dots"

Think of it as **connecting foreign key TO primary key**:

```
FROM table_with_foreign_key
JOIN table_with_primary_key ON foreign_key = primary_key
```

### The pattern

```
JOIN child_table ON child_table.parent_id = parent_table.id
                    └─────────┬─────────┘   └───────┬──────┘
                         foreign key           primary key
```

**Rule of thumb**: Foreign key (the reference) goes first, then equals, then primary key (the thing being referenced).

### But Wait - Order Doesn't Actually Matter!

Here's a secret: **The order in the ON clause doesn't matter to PostgreSQL!**
These are equivalent:

```
-- Version 1
JOIN members ON loans.member_id = members.id

-- Version 2
JOIN members ON members.id = loans.member_id
```

Both work exactly the same!

### So Why Use a Convention?

**Readability and consistency.** Most developers follow this pattern:
Convention 1: Foreign key first

```
JOIN table ON foreign_key = primary_key
```

Convention 2: Follow the FROM order

```
FROM table_a
JOIN table_b ON table_a.column = table_b.column
                └─────┬──────┘
                mentioned first in FROM
```

### My Recommended Pattern

Think of it as "this points to that":

```
FROM loans
JOIN members ON loans.member_id = members.id
                └──────────────────────┬────────┘
                "loans points to members"
```

Read it as: "Join members where the loan's member_id points to the member's id"
