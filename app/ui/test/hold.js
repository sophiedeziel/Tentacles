import { ApolloLink } from '@apollo/client'
import { MockLink } from '@apollo/client/testing'
import { act } from '@testing-library/react'
import { getOperationAST } from 'graphql'
import { Observable } from 'rxjs'

// Holds the answers to `document` (a query, mutation or subscription) until the test calls `release()`, instead of
// answering after a delay: on a busy machine a delay can end before the test looks at the page while it waits.
//
//   const saving = hold(SAVE_DASHBOARD)
//   render(<MockedProvider link={heldLink(mocks, saving)}>…)
//   …assertions while it saves…
//   await saving.release()
export const hold = (document) => {
  const name = getOperationAST(document).name.value
  let open
  const released = new Promise((resolve) => { open = resolve })
  const link = new ApolloLink((operation, forward) => {
    if (operation.operationName !== name) return forward(operation)
    return new Observable((observer) => {
      let closed = false
      const later = (deliver) => (value) => released.then(() => { if (!closed) deliver(value) })
      const subscription = forward(operation).subscribe({
        next: later((value) => observer.next(value)),
        error: later((error) => observer.error(error)),
        complete: later(() => observer.complete())
      })
      return () => {
        closed = true
        subscription.unsubscribe()
      }
    })
  })
  return { link, release: () => act(async () => { open(); await released }) }
}

// MockedProvider's link, answering from `mocks`, with the answers of each `holds` held until it is released
export const heldLink = (mocks, ...holds) => ApolloLink.from([...holds.map(({ link }) => link), new MockLink(mocks)])
