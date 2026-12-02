# Printer Web API Server
The Printer Web API Server is a web-based API for sending remote jobs to a printer. A program or user with a user key sends a print job to the API server to be picked up by a [API client](https://github.com/TrenholmeC/printer-web-api-client) that will forward it to the physical printer.

Communication is as follows:

End User / Program <-> API Server <-> API Client <-> Physical Printer

The status and recieval of print jobs are based on a polling system where both the end user and the API client must ask the API server for updates on any new print jobs or updates in a print job's status.

Authentication with server is done by passing a key defined in ``keys.json`` to an Authorization Bearer header in the HTTP request to the server.

## API Endpoints

### User or Printer
#### `/api/status/:id` (GET)
polls the current status of a print job (see Status Code Sequencing)

### User
#### `/api/script/:script_name` (POST)
* `<arg>` => value

creates a print job using the indicated postscript program

### Printer
#### `/api/printer/poll` (POST)

polls for all new print jobs

#### `/api/printer/update/:id` (POST)
* `status` => print job status code

updates a print job's status (see Status Code Sequencing)

#### `/api/printer/preview/:id`` (POST)

PNG image buffer of a rendering of the print job to be saved and accessed by a user under ``/uploads/<job-id>-pre.png``

#### `/api/printer/print/:id`` (POST)

PNG image buffer of the finished print job to be saved and accessed by a user under ``/uploads/<job-id>.png`` (this is only sent by the API client if the ``rpi`` flag in ``config.json`` is set)

## API Error Codes
* `MAK` [`401`] - Missing Auth Key
* `MIB` [`400`] - Malformed Image Buffer
* `IAK` [`401`] - Invalid Auth Key
* `ISU` [`409`] - Invalid Status Update (see Status Code Sequencing)
* `NAU` [`403`] - Not A User
* `NAP` [`403`] - Not A Printer

## Print Job Status Codes
### Completed
* `CSP` - Successful Print
### Error
* `EPA` - Printer Aborted
* `EPC` - Printer Canceled
* `EPS` - Printer Stopped
* `ETO` - Timeout
### Pending
* `PIQ` - In Queue
* `PNR` - Not Recieved
* `PRP` - Recieved by Printer
### Rejected
* `RBA` - Bad Arguments
* `RUS` - Unimplemented Script

## Status Code Sequencing

1. `PNR` (Print Job Created)
2. `PRP` (Print Job Polled)
3. `R__` (Printer Rejected Print Job; Sequence Terminated) or `PIQ` (Printer Accepted Print Job)
4. `E__` (Error Occured During Printing; Sequence Terminated) or `C__` (Print Completed; Sequence Terminated)