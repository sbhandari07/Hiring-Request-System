import axios from 'axios'
import appSettings from '../config/appSettings'

const siteUrl = appSettings.siteUrl

async function getDigest() {
    const response = await axios.post(`${siteUrl}/_api/contextinfo`, null, {
        headers: {
            Accept: 'application/json;odata=verbose'
        }
    })

    return response.data.d.GetContextWebInformation.FormDigestValue
}

const spRestService = {

    async getCurrentUser() {
        const url = `${siteUrl}/_api/web/currentuser`

        const response = await axios.get(url, {
            headers: {
                Accept: 'application/json;odata=verbose'
            }
        })

        return response.data.d
    },


    async getItems(listName, query = '', siteUrl = appSettings.hiringSiteUrl) {
        const url = `${siteUrl}/_api/web/lists/getbytitle('${listName}')/items${query}`

        const response = await axios.get(url, {
            headers: {
                Accept: 'application/json;odata=verbose'
            }
        })

        return response.data.d.results
    },

    async getItemById(listName, id, query = '') {
        const url = `${siteUrl}/_api/web/lists/getbytitle('${listName}')/items(${id})${query}`

        const response = await axios.get(url, {
            headers: {
                Accept: 'application/json;odata=verbose'
            }
        })

        return response.data.d
    },

    async addItem(listName, data) {
        debugger;
        const digest = await getDigest()

        const response = await axios.post(
            `${siteUrl}/_api/web/lists/getbytitle('${listName}')/items`,
            {
                __metadata: {
                    type: `SP.Data.${listName.replace(/\s/g, '_x0020_')}ListItem`
                },
                ...data
            },
            {
                headers: {
                    accept: 'application/json;odata=verbose',
                    'content-type': 'application/json;odata=verbose',
                    'x-requestdigest': digest
                }
            }
        )

        return response.data.d
    },

    async updateItem(listName, id, data) {
        const digest = await getDigest()

        await axios.post(
            `${siteUrl}/_api/web/lists/getbytitle('${listName}')/items(${id})`,
            {
                __metadata: {
                    type: `SP.Data.${listName.replace(/\s/g, '_x0020_')}ListItem`
                },
                ...data
            },
            {
                headers: {
                    Accept: 'application/json;odata=verbose',
                    'Content-Type': 'application/json;odata=verbose',
                    'X-RequestDigest': digest,
                    'X-HTTP-Method': 'MERGE',
                    'IF-MATCH': '*'
                }
            }
        )
    },

    async uploadFileToLibrary(libraryName, folderName, file, siteUrl = appSettings.hiringSiteUrl) {
        const digest = await getDigest(siteUrl)

        await this.ensureFolder(libraryName, folderName, siteUrl)

        const folderUrl = `${libraryName}/${folderName}`

        const uploadUrl =
            `${siteUrl}/_api/web/GetFolderByServerRelativeUrl('${folderUrl}')` +
            `/Files/add(url='${file.name}',overwrite=true)?$expand=ListItemAllFields`

        const response = await axios.post(uploadUrl, file, {
            headers: {
                Accept: 'application/json;odata=verbose',
                'X-RequestDigest': digest
            }
        })

        return response.data.d
    },

    async ensureFolder(libraryName, folderName) {
        const digest = await getDigest()

        const serverRelativeUrl = `${libraryName}/${folderName}`

        try {
            await axios.post(
                `${siteUrl}/_api/web/folders`,
                {
                    __metadata: { type: 'SP.Folder' },
                    ServerRelativeUrl: serverRelativeUrl
                },
                {
                    headers: {
                        Accept: 'application/json;odata=verbose',
                        'Content-Type': 'application/json;odata=verbose',
                        'X-RequestDigest': digest
                    }
                }
            )
        } catch (e) {
            // folder may already exist
        }
    },

    async getUsersFromGroup(groupName) {
        const url = `${siteUrl}/_api/web/sitegroups/getbyname('${groupName}')/users`

        const response = await axios.get(url, {
            headers: {
                Accept: 'application/json;odata=verbose'
            }
        })

        return response.data.d.results
    },

    async updateDocumentMetadata(libraryName, uploadedFile, data, siteUrl = appSettings.hiringSiteUrl) {
        const digest = await getDigest(siteUrl)

        const itemUri = uploadedFile.ListItemAllFields.__deferred
            ? uploadedFile.ListItemAllFields.__deferred.uri
            : uploadedFile.ListItemAllFields.__metadata.uri

        const entityType = await this.getListItemEntityType(libraryName, siteUrl)

        await axios.post(
            itemUri,
            {
                __metadata: {
                    type: entityType
                },
                ...data
            },
            {
                headers: {
                    Accept: 'application/json;odata=verbose',
                    'Content-Type': 'application/json;odata=verbose',
                    'X-RequestDigest': digest,
                    'X-HTTP-Method': 'MERGE',
                    'IF-MATCH': '*'
                }
            }
        )
    },

    async getListItemEntityType(listName, siteUrl = appSettings.hiringSiteUrl) {
        const response = await axios.get(
            `${siteUrl}/_api/web/lists/getbytitle('${listName}')?$select=ListItemEntityTypeFullName`,
            {
                headers: {
                    Accept: 'application/json;odata=verbose'
                }
            }
        )

        return response.data.d.ListItemEntityTypeFullName
    }
}

export default spRestService